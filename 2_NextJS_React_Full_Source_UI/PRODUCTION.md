# Production Setup — Jawali Telecom Bahrain

## Required Vercel environment variables

Set in Vercel → Project → Settings → Environment Variables (Production), then redeploy:

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://jawalibahrain.com` (or the live domain) — used for sitemap/robots/canonical URLs |
| `ADMIN_USERNAME` | Yes | Admin login username (no default exists in code) |
| `ADMIN_PASSWORD` | Yes | Strong password; never commit it |
| `ADMIN_JWT_SECRET` | Yes | Long random secret (32+ chars) used to sign the admin session JWT |
| `DB_HOST` | For real data | MySQL host; leaving it empty runs the app on in-memory demo data |
| `DB_USER` | For real data | MySQL user |
| `DB_PASSWORD` | For real data | MySQL password |
| `DB_NAME` | For real data | e.g. `jawalitelecom` |

Without `ADMIN_*`, `/api/admin/login` returns 503 and all admin pages/APIs are locked.

## MySQL activation steps

1. Create a MySQL 8 database (e.g. `jawalitelecom`) and a user with full rights on it.
2. Import `database/schema.sql`, then `database/seed.sql`.
3. Set `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` in Vercel.
4. Redeploy. New orders are then also inserted into `orders` / `order_items`.

## Admin login setup

1. Set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_JWT_SECRET` (see above).
2. Redeploy, open `/admin/login`, and sign in with those values.
3. The session is a signed JWT in an httpOnly cookie (7 days). There are no
   hardcoded passwords — rotating `ADMIN_JWT_SECRET` invalidates all sessions.

## Important limitations

- **Without `DB_*` env vars the app runs on shared in-memory demo data**
  (seed products/categories/settings and a shared in-memory order/review
  store). Orders and reviews are **lost on redeploy/restart** and are not
  shared reliably across serverless instances. Set up MySQL before taking
  real orders.
- **Card payment stays disabled** (`credit_card` is inactive in the seed)
  until a real payment gateway (e.g. Tap Payments with Benefit/BenefitPay)
  is connected and tested. BenefitPay/STC Pay are manual-transfer methods;
  COD is available.
- The BenefitPay IBAN in the seed is intentionally blank — fill in the real
  merchant IBAN in Admin → Payments before telling customers to transfer.

## Domain step

Point the domain at Vercel, then set `NEXT_PUBLIC_SITE_URL` to the final
`https://` domain and redeploy so sitemap.xml / robots.txt use it.
