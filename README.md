# SettleScan

> **Scan. Pay with crypto. Settled in USDC — with a notification and a digital receipt the second it lands on-chain.**

SettleScan is a native Android point-of-sale app for small merchants, built for the Superteam Earn **Long Tail: Seeker Mobile Apps with CoinGecko Data** hackathon (CoinGecko API × Solana Mobile).

The merchant prices in Indonesian Rupiah (local fiat) and chooses the settlement token — USDC by default, or SOL. The customer scans a QR code (or opens a shared payment link) carrying a **Solana Pay request**, checks the token's CoinGecko liquidity info, and signs with their wallet. The moment the transaction is finalized on Solana, **both sides get a confirmation notification and a digital receipt**.

Built during the hackathon build window (1–15 December 2026).

## Download & Demo

- **Android APK (devnet build):** [SettleScan.apk](https://github.com/azkaanugrah30-debug/settlescan/releases/download/V1.0/SettleScan.apk) — from the [v1.0 release](https://github.com/azkaanugrah30-debug/settlescan/releases/tag/V1.0). Install it on any Android device, connect a wallet (e.g. Phantom in Testnet Mode, or the Fake Wallet), and run the full flow.
- **Demo video (2:33):** [Watch on YouTube](https://youtu.be/uhrko7ZLj_o) — the complete merchant → customer payment flow on a real device, ending in the on-chain notification and digital receipt.

---

## Features

- **Merchant mode — your phone is the terminal.** Enter an amount in Rupiah, get a USDC price with a CoinGecko rate locked for 60 seconds (visible countdown; an expired rate asks for a refresh instead of silently changing the price).
- **Liquidity check before paying.** Before paying with a token, the customer sees its largest CoinGecko pool and a plain-language warning if liquidity is thin.
- **Scan or share — one payment request.** The Solana Pay URL is rendered as a QR code that works on any device, including emulators, and can also be shared as a payment link (e.g. via WhatsApp) or pasted manually in the Pay screen.
- **Wallet flow that just works.** Connect and sign through Mobile Wallet Adapter / Seeker Connect — testable end-to-end with the Fake Wallet on any Android device or emulator.
- **On-chain confirmation tracking.** Every payment request carries a unique Solana Pay `reference`; the app tracks it through *waiting → detected → finalized*.
- **Notifications for both sides.** Merchant: "Rp150.000 received — 9.24 USDC · finalized" with a register sound. Customer: a digital receipt (fiat amount, token paid, CoinGecko rate at payment time, transaction signature, explorer link).
- **Receipts & history.** Every completed payment is stored as a digital receipt in an in-app history, with the CoinGecko rate used at payment time.

## Screenshots

Real captures from the app running on a phone (devnet):

| | |
|---|---|
| ![Merchant — bill created with QR](screenshots/1230dba2-2aa7-47a7-952d-0b98f02969b9.jpeg) | ![Home — live SOL price](screenshots/5c6d1123-ddb4-493e-b284-8732aeb29a29.jpeg) |
| Merchant creates a bill — CoinGecko rate locked, Solana Pay QR ready to scan or share | Live SOL price in Rupiah on the home screen — Data by CoinGecko |
| ![Customer — payment details](screenshots/3bd837b1-e68e-4583-8251-2b6c706c2d8c.jpeg) | ![Paid — notification](screenshots/28a6967d-eda8-440f-99af-116bdfe0bcbf.jpeg) |
| Customer reviews the payment details and signs in their wallet | Payment finalized on-chain — "Payment successful" with the notification banner |

See the `screenshots/` folder.

## Setup

### Prerequisites

- **Node.js** (LTS) and npm
- **Expo** tooling (via `npx expo` — no global install needed)
- **Android**: a physical Android device or an Android emulator
- A Solana wallet on the device — for development, install the **Fake Wallet** (Solana Mobile) and switch it to **Devnet**, then fund it with free devnet SOL from a faucet
- A **CoinGecko API key** (hackathon builders: claim the complimentary Analyst plan before **12 Dec, 23:59 UTC**) — the key lives **only** on the proxy server, never in the app

### 1. Proxy server (CoinGecko + rate lock + payment watcher)

```bash
cd server
npm i
cp .env.example .env   # fill in COINGECKO_API_KEY and Solana RPC URL
npm start
```

### 2. Mobile app (Expo / React Native)

```bash
cd app
npm i
cp .env.example .env   # fill in EXPO_PUBLIC_SETTLESCAN_SERVER_URL pointing at the server above
npx expo run:android   # development build — Mobile Wallet Adapter does not work in Expo Go
```

Then open the app on your Android device / emulator, connect the (Fake) Wallet, and run a first devnet payment: Merchant creates a bill → Customer scans the QR → sign → watch the confirmation notification arrive.

### Environment variables

| Where | Variable | Purpose |
|---|---|---|
| `server/.env` | `COINGECKO_API_KEY` | CoinGecko Analyst API key — **server only, never commit, never ship in the APK** |
| `server/.env` | `SOLANA_RPC_URL` | Solana RPC endpoint (devnet by default) |
| `server/.env` | `PORT` | Proxy server port |
| `app/.env` | `EXPO_PUBLIC_SETTLESCAN_SERVER_URL` | Base URL of the proxy server the app talks to |

See `.env.example` in each folder. No real keys are committed to this repository.

## How CoinGecko API is used

CoinGecko data is at the core of SettleScan — it decides the price, whether a token is safe to accept, and what the receipt says:

- **Simple price (multi-fiat)** — converts the merchant's Rupiah (and other local fiat) price into USDC/SOL in real time, and produces the **locked rate**: the rate shown at bill creation is locked for **60 seconds** so the amount the customer signs is the amount the merchant quoted.
- **Onchain token price** — prices the token the customer wants to pay with, on Solana, at payment time; the rate actually used is printed on the digital receipt.
- **Token pools (onchain)** — before paying, the app fetches the token's Solana liquidity pools and applies a liquidity threshold. If the largest pool is too thin, the customer gets a clear warning *before* signing, not a stuck settlement after it.
- **Attribution** — CoinGecko is attributed on every screen that shows price, rate, or liquidity data, following the CoinGecko attribution guide.
- **API key safety** — the CoinGecko API key is **only** used by the small proxy server (`server/`). The Android app never contains or calls CoinGecko with a key; anything bundled in an APK can be extracted, so no key ships in the app or in this repo.

## How Solana Mobile is used

- **Official template** — the app is scaffolded from the official Solana Mobile template (`npx solana-mobile@latest create`, Expo / React Native). It is a native Android app — not a PWA or a wrapped web app.
- **Mobile Wallet Adapter / Seeker Connect** — all wallet connect and transaction signing goes through Mobile Wallet Adapter (Seeker Connect on Seeker devices). The flow is fully testable with the Fake Wallet.
- **Solana Pay** — each bill is a Solana Pay transfer request, delivered as a **QR code** and as a **shareable payment link** carrying the exact same URL.
- **Reference tracking to finalization** — every request carries a unique `reference`; the app watches for the transaction on-chain and only marks the payment complete — and fires the notifications and receipt — once it is **finalized**.
- **Networks** — developed and demoed on **devnet**; settlement in USDC (default) or SOL.

## Architecture (short version)

```
┌────────────────┐   price / rate-lock / watcher   ┌──────────────────┐
│  Android app   │ ───────────────────────────────▶│  Proxy server    │
│  (Expo / RN)   │                                  │  (Node)          │
│                │◀──────── CoinGecko data ────────│  · CoinGecko API │
│  Merchant mode │                                  │  · Solana RPC    │
│  Customer mode │                                  └──────────────────┘
└───────┬────────┘
        │  Solana Pay URL:
        ├── QR code (customer scans)
        └── Payment link (shared / pasted)
        │
        ▼  sign via Mobile Wallet Adapter
   Solana (devnet / mainnet) — USDC settlement, reference-tracked to finalized
```

- `app/` — Expo / React Native app (merchant + customer modes, QR + payment links, notifications, receipts).
- `server/` — small Node proxy: CoinGecko proxy + 60-second rate lock + payment watcher that triggers confirmations.
- `docs/` — demo script and submission checklist.

## Feature status

**MVP (built & demoed)**
- Merchant + customer modes in one app
- Pay with SOL / USDC; Rupiah pricing with 60-second CoinGecko rate lock
- Liquidity check for the payment token (onchain pools)
- QR code + shareable payment link, same Solana Pay URL
- MWA connect + sign, reference tracking to finalized
- Confirmation notifications on both sides, digital receipts, history

**Decision gate (not claimed unless working in code)**
- *Pay with any token → automatic swap into USDC* (via an aggregator) is a stretch goal behind a build-time decision gate: it ships only if proven working end-to-end on devnet. Otherwise, long-tail tokens are still priced and liquidity-checked, and payment is taken in the liquid tokens listed above. Per the listing rules, integrations that are not in the working code are not claimed.

## License

MIT — see [LICENSE](LICENSE).

## Attribution

- Market, price, and liquidity data by **CoinGecko API** — attributed in-app on every price screen.
- Built with the **Solana Mobile** stack (Mobile Wallet Adapter, Solana Pay) and the official Solana Mobile template.
- Hackathon: Superteam Earn — *Long Tail: Seeker Mobile Apps with CoinGecko Data*.
