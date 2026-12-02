// Legacy dual-fire tracking — DISABLED.
//
// This helper used to fire every event twice more (browser fbq + a CAPI
// relay through the admin test endpoint) on top of the dataLayer/GTM
// pipeline and the server-side tracking in the orders API. One purchase
// therefore showed up to 4 times in the client's dashboards.
//
// Single-pipeline architecture now:
//   • Browser events → lib/track.js trackEvent() → dataLayer → GTM
//   • Purchase (server) → lib/serverTrack.js from POST /api/orders,
//     event_id = order number, deduplicated with the browser event.
// This function is kept as a no-op so existing imports do not break.
export function trackClientAndServer() {}
