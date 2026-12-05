# TapLunas core — clean-room logic (no template code)

Written 5 Dec 2026, during the hackathon build window. This folder was
created **without reading or copying any file from `app/`** (the official
Solana Mobile scaffold, which is under a security double-check and must not
be opened/edited until Kaihafa decides). It is built only from:

- the Solana Pay transfer-request URL spec (`solana:<recipient>?amount&reference&label&message&memo&spl-token`)
- the TapLunas proxy server's API in `../server/src/index.js` (verified by reading it)
- the concept doc in `../goals/.../Konsep-dan-Rencana-Build-TapLunas.md`

## What's here

| File | Does |
|---|---|
| `src/solana-pay.js` | Builds/parses the Solana Pay URL — the **same URL** is broadcast over NFC (HCE) and rendered as QR. Also base58 helpers + fresh `reference` generation. |
| `src/proxy-client.js` | fetch client for the proxy (`/api/price`, `/api/quote`, `/api/liquidity/:mint`, `/api/payments/watch`, `/api/payments/:reference/status`). Never sends or stores a CoinGecko key. |
| `src/receipt.js` | Payment status machine (`waiting → detected → finalized`, plus `failed`/`timeout`), 60s quote countdown, digital receipt, merchant/customer notification texts, daily recap. |

## Test

```bash
cd core
npm test   # node --test, no dependencies; 7 tests
```

Verified 5 Dec 2026: **7/7 pass**. Server tests re-verified the same morning: **4/4 pass** (`cd ../server && npm test`).

## How it plugs in — either decision path

- **If Kaihafa picks the official scaffold:** copy `core/src/*.js` into the app
  (as `.ts`, or keep as JS) and wire them to the template's existing
  Mobile Wallet Adapter connect/sign flow, QR component, and notification
  setup. The core already speaks the server's exact endpoints.
- **If Kaihafa picks a from-scratch rewrite:** these files are the
  app-independent heart of it — the new shell only has to add Expo config,
  MWA connect/sign, NFC HCE broadcast, QR rendering, and local notifications
  around them.

## Still missing (app shell, not core)

Merchant/customer screens, wallet connect + sign via MWA, NFC HCE, QR
rendering, local notifications, history storage, and `app/.env.example`
(the root README tells the user to `cp .env.example .env` in `app/`, but
that file does not exist yet). The root README currently describes these
features as built — that wording must be corrected to "planned" until the
shell exists, or judges installing the APK will find the stock template.
