// NOTE: no direct fbq()/gtag() bridges here on purpose. GTM is the ONLY
// pipeline: if the container loads the Meta pixel base code, window.fbq
// exists, and a direct fbq('track', ...) from here would fire every
// event a SECOND time next to the GTM tag (duplicate ViewContent etc.
// in Events Manager). Everything goes to the dataLayer, once.

// Normalise any product / cart-line shape into the GA4 item schema used
// by the reference Shopify data-layer code (item_id, item_name,
// item_category, item_brand, price, quantity).
export function toTrackItem(p = {}) {
  return {
    item_id: String(p.item_id ?? p.id ?? ''),
    item_name: p.item_name || p.title || '',
    item_category: p.item_category || p.category_name || p.sub_category || '',
    item_brand: p.item_brand || p.brand || '',
    price: Number(p.price) || 0,
    quantity: Number(p.quantity ?? p.qty) || 1,
  };
}

// Single browser-side tracking entry point. Every event is pushed to the
// dataLayer in the full reference schema: a GA4 `ecommerce` block
// (value + currency + normalised items) plus a Meta-style `facebook`
// block (content_ids / contents / num_items) so GTM tags for GA4, Meta,
// TikTok and Google Ads can all read the same push.
export function trackEvent(name, payload = {}) {
  try {
    if (typeof window === 'undefined') return;

    const raw = payload.ecommerce || {};
    const items = (raw.items || []).map(toTrackItem);
    const value =
      raw.value != null
        ? Number(raw.value)
        : items.reduce((s, i) => s + i.price * i.quantity, 0);
    const currency = raw.currency || 'BHD';
    const ecommerce = { ...raw, items, value, currency };
    const { ecommerce: _ecommerce, ...rest } = payload || {};

    const push = { event: name, ecommerce, ...rest };
    if (items.length) {
      push.facebook = {
        content_type: 'product',
        content_ids: items.map((i) => i.item_id),
        content_name: items.map((i) => i.item_name),
        content_category: [
          ...new Set(items.map((i) => i.item_category).filter(Boolean)),
        ].join(', '),
        value,
        currency,
        num_items: items.reduce((s, i) => s + i.quantity, 0),
        contents: items.map((i) => ({
          id: i.item_id,
          item_price: i.price,
          quantity: i.quantity,
        })),
      };
    }

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(push);
  } catch (err) {
    // Tracking must never break the storefront.
  }
}
