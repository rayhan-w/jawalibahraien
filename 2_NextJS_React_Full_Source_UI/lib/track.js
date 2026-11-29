const FB_EVENT_MAP = {
  view_item: 'ViewContent',
  add_to_cart: 'AddToCart',
  view_cart: 'ViewCart',
  begin_checkout: 'InitiateCheckout',
  purchase: 'Purchase',
  view_item_list: 'ViewContent',
};

export function trackEvent(name, payload = {}) {
  try {
    if (typeof window === 'undefined') return;

    const ecommerce = payload.ecommerce || {};
    const { ecommerce: _ecommerce, ...rest } = payload || {};

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: name, ecommerce, ...rest });

    if (typeof window.gtag === 'function') {
      window.gtag('event', name, ecommerce);
    }

    const mapped = FB_EVENT_MAP[name];
    if (mapped && typeof window.fbq === 'function') {
      const items = ecommerce.items || [];
      window.fbq('track', mapped, {
        value: ecommerce.value,
        currency: ecommerce.currency,
        contents: items.map((i) => ({ id: i.item_id, quantity: i.quantity || 1 })),
        content_type: 'product',
      });
    }
  } catch (err) {
    // Tracking must never break the storefront.
  }
}
