// Server-side translation helper (counterpart of lib/translate.js).
// The admin form auto-translates in the browser, but that depends on the
// shop owner's browser/network reaching the free providers — when it
// silently failed, products were saved with NO Arabic at all. The API
// now guarantees bilingual fields itself: whenever a product (or
// category) is saved with one language filled and the other empty, the
// empty side is translated here before the row is written.
// Best-effort by design: any provider failure leaves the field empty
// and NEVER blocks or fails the save.

const MAX_CHUNK = 400;
const TIMEOUT_MS = 9000;

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; JawalyStore/1.0)' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function viaGoogle(text, from, to) {
  const url =
    'https://translate.googleapis.com/translate_a/single?client=gtx' +
    `&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
  const data = await fetchJson(url);
  if (!data || !Array.isArray(data[0])) return null;
  const out = data[0].map((seg) => (seg && seg[0]) || '').join('');
  return out && out.trim() ? out : null;
}

async function viaMyMemory(text, from, to) {
  const url =
    'https://api.mymemory.translated.net/get' +
    `?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
  const data = await fetchJson(url);
  const translated = data && data.responseData && data.responseData.translatedText;
  if (!translated || !String(translated).trim()) return null;
  const upper = String(translated).toUpperCase();
  if (upper.includes('MYMEMORY WARNING') || upper.includes('QUOTA')) return null;
  return translated;
}

async function viaLingva(text, from, to) {
  const url = `https://lingva.ml/api/v1/${from}/${to}/${encodeURIComponent(text)}`;
  const data = await fetchJson(url);
  const translated = data && data.translation;
  return translated && String(translated).trim() ? translated : null;
}

const PROVIDERS = [viaGoogle, viaMyMemory, viaLingva];

function splitChunks(text) {
  if (text.length <= MAX_CHUNK) return [text];
  const sentences = text.match(/[^.!?\n]+[.!?]*\s*/g) || [text];
  const chunks = [];
  let current = '';
  for (const sentence of sentences) {
    if (sentence.length > MAX_CHUNK) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      let rest = sentence;
      while (rest.length > MAX_CHUNK) {
        chunks.push(rest.slice(0, MAX_CHUNK));
        rest = rest.slice(MAX_CHUNK);
      }
      current = rest;
      continue;
    }
    if ((current + sentence).length > MAX_CHUNK && current) {
      chunks.push(current);
      current = '';
    }
    current += sentence;
  }
  if (current) chunks.push(current);
  return chunks;
}

async function translateChunk(chunk, from, to) {
  for (const provider of PROVIDERS) {
    try {
      const result = await provider(chunk, from, to);
      if (result && String(result).trim()) return result;
    } catch (err) {
      // fall through to the next provider
    }
  }
  return null;
}

export async function translateTextServer(text, from, to) {
  if (!text || !String(text).trim()) return '';
  if (from === to) return text;
  const lines = String(text).split('\n');
  const outLines = [];
  for (const line of lines) {
    if (!line.trim()) {
      outLines.push('');
      continue;
    }
    const chunks = splitChunks(line);
    const parts = [];
    for (const chunk of chunks) {
      const translated = await translateChunk(chunk, from, to);
      if (translated === null) return null;
      parts.push(translated);
    }
    outLines.push(parts.join(''));
  }
  return outLines.join('\n');
}

// Fill whichever side of each [enKey, arKey] pair is empty, in place.
// An _ar value that merely COPIES the English text (an old API fallback
// did exactly that for category names) counts as missing: it is not
// Arabic, so translate it for real.
const ARABIC_RE = /[\u0600-\u06FF]/;
export async function ensureBilingual(obj, pairs) {
  if (!obj) return obj;
  for (const [enKey, arKey] of pairs) {
    const enVal = obj[enKey] == null ? '' : String(obj[enKey]);
    const arVal = obj[arKey] == null ? '' : String(obj[arKey]);
    const arIsJustCopy =
      enVal.trim() &&
      arVal.trim() &&
      enVal.trim().toLowerCase() === arVal.trim().toLowerCase() &&
      !ARABIC_RE.test(arVal);
    if (enVal.trim() && (!arVal.trim() || arIsJustCopy)) {
      const t = await translateTextServer(enVal, 'en', 'ar');
      if (t && t.trim()) obj[arKey] = t;
    } else if (arVal.trim() && !enVal.trim()) {
      const t = await translateTextServer(arVal, 'ar', 'en');
      if (t && t.trim()) obj[enKey] = t;
    }
  }
  return obj;
}

export const PRODUCT_TEXT_PAIRS = [
  ['title', 'title_ar'],
  ['description', 'description_ar'],
  ['features', 'features_ar'],
  ['short_description', 'short_description_ar'],
  ['badge', 'badge_ar'],
];

export default ensureBilingual;
