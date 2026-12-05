# SettleScan — Submission Checklist

**Listing:** Superteam Earn — *Long Tail: Seeker Mobile Apps with CoinGecko Data* (CoinGecko API × Solana Mobile)
**Build window:** 1–15 December 2026 · **Results:** 22 December 2026
**Rule of thumb:** judges install the APK and run the connect + sign flow themselves. If it isn't in the working code, it doesn't count — don't claim it.

Fill the **Status** column with `✅` / `⬜` and the date the item was met.

| # | Item | What the listing requires | Status | Evidence / Link |
|---|---|---|---|---|
| 1 | Public GitHub repo | Public GitHub repo; project built during the hackathon (from 1 Dec) | ✅ 2026-12-05 | Public repo, commits on 5 Dec (dc99fc5, 4ae7dee, 921a151); binary assets (icon/splash/font) still to be uploaded to the repo |
| 2 | Installable APK in a GitHub Release | Installable APK linked from the README (a GitHub release works) | ⬜ | Builds run on EAS; the final APK goes into a GitHub Release once the phone test passes |
| 3 | APK tested clean | APK installed fresh on a clean device/emulator; connect + sign flow runs end-to-end as a judge would | ⬜ | Waiting on Kaihafa: install the APK on his phone → check the UI + live price → test a payment with Fake Wallet (devnet) |
| 4 | Demo video ≤ 3 min, public | Demo video up to 3 minutes (YouTube / Loom / X), viewable by anyone with the link, showing the wallet flow on a Seeker, Android device, or emulator with the Fake Wallet | ⬜ | |
| 5 | Complete README | README with setup steps, "How CoinGecko API is used" section, "How Solana Mobile is used" section, 2–4 screenshots or GIFs | ⬜ (partial, 2026-12-05) | Setup + both sections are in; screenshots still placeholders — waiting for 4 screenshots from the phone test |
| 6 | `.env.example` with no real keys | `.env.example` committed with placeholder values only — no real keys anywhere in the repo | ✅ 2026-12-05 | Checked 2026-12-05: server/.env.example holds placeholders only; app/.env.example holds a placeholder URL only; no .env file in `git ls-files` |
| 7 | CoinGecko attribution | CoinGecko API data attributed wherever it is shown, following the CoinGecko attribution guide | ✅ 2026-12-05 | `COINGECKO_ATTRIBUTION = 'Data by CoinGecko'` shown on the home & merchant screens; the server returns attribution in /api/price |
| 8 | No API key in repo / APK | CoinGecko called only through the controlled proxy/backend; no API key bundled in the APK or committed to the repo (a leaked key takes an entry out of the running) | ✅ 2026-12-05 | Key lives only in the server env (Vercel); the app only calls the proxy; no .env/key in git |
| 9 | Native Android app from the official template | Scaffolded with `npx solana-mobile@latest create` (Expo / React Native / Kotlin template); **not** a web app, PWA, or wrapped web app (Bubblewrap / webshell are rejected) | ✅ 2026-12-05 | Official Solana Mobile scaffold (Expo/RN); native APK built with EAS |
| 10 | Wallet flow works | Connect and sign through Mobile Wallet Adapter or Seeker Connect actually works in the submitted APK | ⬜ | |
| 11 | CoinGecko is core to the product | CoinGecko data is a core part of the product (pricing, rate lock, liquidity check, receipt rate) — not a decorative add-on | ✅ 2026-12-05 | Live pricing, 60-second rate lock, onchain pool liquidity check, and the rate printed on receipts — all via the CoinGecko proxy in lib/settlescan |
| 12 | Deployed | App works against devnet or mainnet | ✅ 2026-12-05 | Server live at settlescan-zeta.vercel.app — /health ok & /api/price returning live SOL prices, re-checked 2026-12-05; EAS preview/prod env point at this URL |
| 13 | One project, one track | This mobile app is entered in **this track only** — not also in Consumer Apps. One project can win once per track | ✅ 2026-12-05 | Checked 2026-12-05: SettleScan is entered only in the Seeker Mobile Apps track; Kaihafa's other Long Tail projects sit in different tracks |
| 14 | Not a plain template | The submission is substantially more than the official template with a new skin | ✅ 2026-12-05 | Template demo tab removed, snackbar dropped; original features: merchant Solana Pay QR bills, rate lock, liquidity check, notifications + receipts |
| 15 | Free Analyst API claim | Access form submitted **before 12 Dec, 23:59 UTC** — Analyst plan free until 31 Dec | ✅ 2026-12-05 | Kaihafa received the Analyst key on 2026-12-05 and it is verified working via the Pro API — well before the 12 Dec 23:59 UTC deadline |
| 16 | Submit before the deadline | Submitted on the listing page **before 15 Dec** (build window ends 15 Dec; target: submit 14 Dec, keep 15 Dec as buffer) | ⬜ | |

## What gets a submission thrown out (from the listing — re-check before submitting)

| Disqualification / not-considered risk | Checked? |
|---|---|
| Web app / PWA / wrapped web app | ⬜ |
| Wallet flow broken when judges install the APK | ⬜ |
| Claimed integrations ("uses MWA" / "uses CoinGecko") that aren't in the working code | ⬜ |
| Template with a new skin and little else | ⬜ |
| Slides / mock-ups / concept video without a working build | ⬜ |
| Leaked API key, fabricated results, or one project entered in several tracks | ⬜ |

## Key dates

| Date | Event |
|---|---|
| 1 Dec 2026 | Build window opens — only features built from this date count |
| **12 Dec 2026, 23:59 UTC** | Free CoinGecko Analyst API claim deadline (access form) |
| **15 Dec 2026** | Build window closes — submit before this date |
| 22 Dec 2026 | Results announced |
| 31 Dec 2026 | Free Analyst access ends |

## Prize notes (context, not requirements)

USDC goes to 1st–3rd place only ($3,000 / $2,000 / $1,250). A total of 8 Seekers + Analyst packages are shared across the top 5; devices and plans can't be cashed out. Winners complete KYC with Solana Mobile before payout.
