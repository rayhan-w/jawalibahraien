// Client-side translation helper with a provider fallback chain.
// Used by the admin product form to auto-fill the Arabic fields from
// English (and vice versa). No API key required.
// Returns the translated string, '' for empty input, or null when every
// provider failed (caller should then leave the field for manual entry).

const MAX_CHUNK = 400;
const TIMEOUT_MS = 12000;

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// (a) Google Translate gtx endpoint
async function viaGoogle(text, from, to) {
  const url =
    'https://translate.googleapis.com/translate_a/single?client=gtx' +
    `&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
  const data = await fetchJson(url);
  if (!data || !Array.isArray(data[0])) return null;
  const out = data[0].map((seg) => (seg && seg[0]) || '').join('');
  return out && out.trim() ? out : null;
}

// (b) MyMemory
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

// (c) Lingva Translate
async function viaLingva(text, from, to) {
  const url = `https://lingva.ml/api/v1/${from}/${to}/${encodeURIComponent(text)}`;
  const data = await fetchJson(url);
  const translated = data && data.translation;
  return translated && String(translated).trim() ? translated : null;
}

const PROVIDERS = [viaGoogle, viaMyMemory, viaLingva];

// Split a single line into chunks of <= MAX_CHUNK chars, preferring
// sentence boundaries so chunks are not cut mid-sentence.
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

export async function translateText(text, from, to) {
  if (!text || !String(text).trim()) return '';
  if (from === to) return text;

  // Translate line by line so newlines in the original are preserved.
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
      if (translated === null) return null; // total failure
      parts.push(translated);
    }
    outLines.push(parts.join(''));
  }
  return outLines.join('\n');
}

export default translateText;
