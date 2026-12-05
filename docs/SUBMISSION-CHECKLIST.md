# SettleScan — Submission Checklist

**Listing:** Superteam Earn — *Long Tail: Seeker Mobile Apps with CoinGecko Data* (CoinGecko API × Solana Mobile)
**Build window:** 1–15 December 2026 · **Results:** 22 December 2026
**Rule of thumb:** judges install the APK and run the connect + sign flow themselves. If it isn't in the working code, it doesn't count — don't claim it.

Isi kolom **Status** dengan `✅` / `⬜` dan tanggal saat item terpenuhi.

| # | Item | Syarat dari listing | Status | Bukti / Link |
|---|---|---|---|---|
| 1 | Repo GitHub publik | Public GitHub repo; project built during the hackathon (from 1 Dec) | ⬜ | |
| 2 | APK terinstal di GitHub Release | Installable APK linked from the README (a GitHub release works) | ⬜ | |
| 3 | APK diuji bersih | APK installed fresh on a clean device/emulator; connect + sign flow runs end-to-end as a judge would | ⬜ | |
| 4 | Video demo ≤ 3 menit, publik | Demo video up to 3 minutes (YouTube / Loom / X), viewable by anyone with the link, showing the wallet flow on a Seeker, Android device, or emulator with the Fake Wallet | ⬜ | |
| 5 | README lengkap | README with setup steps, "How CoinGecko API is used" section, "How Solana Mobile is used" section, 2–4 screenshots or GIFs | ⬜ | |
| 6 | `.env.example` tanpa key asli | `.env.example` committed with placeholder values only — no real keys anywhere in the repo | ⬜ | |
| 7 | Atribusi CoinGecko | CoinGecko API data attributed wherever it is shown, following the CoinGecko attribution guide | ⬜ | |
| 8 | Tidak ada API key di repo / APK | CoinGecko called only through the controlled proxy/backend; no API key bundled in the APK or committed to the repo (a leaked key takes an entry out of the running) | ⬜ | |
| 9 | App Android native dari template resmi | Scaffolded with `npx solana-mobile@latest create` (Expo / React Native / Kotlin template); **not** a web app, PWA, or wrapped web app (Bubblewrap / webshell are rejected) | ⬜ | |
| 10 | Wallet flow bekerja | Connect and sign through Mobile Wallet Adapter or Seeker Connect actually works in the submitted APK | ⬜ | |
| 11 | CoinGecko adalah inti produk | CoinGecko data is a core part of the product (pricing, rate lock, liquidity check, receipt rate) — not a decorative add-on | ⬜ | |
| 12 | Deployed | App works against devnet or mainnet | ⬜ | |
| 13 | Satu proyek, satu track | This mobile app is entered in **this track only** — not also in Consumer Apps. One project can win once per track | ⬜ | |
| 14 | Bukan template polos | The submission is substantially more than the official template with a new skin | ⬜ | |
| 15 | Klaim API Analyst gratis | Access form submitted **before 12 Dec, 23:59 UTC** — Analyst plan free until 31 Dec | ⬜ | |
| 16 | Submit sebelum deadline | Submitted on the listing page **before 15 Dec** (build window ends 15 Dec; target: submit 14 Dec, keep 15 Dec as buffer) | ⬜ | |

## Yang membuat submission gugur (dari listing — cek ulang sebelum submit)

| Risiko diskualifikasi / tidak dinilai | Sudah dicek? |
|---|---|
| Web app / PWA / wrapped web app | ⬜ |
| Wallet flow tidak bekerja saat juri instal APK | ⬜ |
| Klaim integrasi ("uses MWA" / "uses CoinGecko") yang tidak ada di kode yang bekerja | ⬜ |
| Template dengan skin baru dan sedikit tambahan lain | ⬜ |
| Slide / mock-up / video konsep tanpa working build | ⬜ |
| API key bocor, hasil fabrikasi, atau satu proyek dimasukkan ke beberapa track | ⬜ |

## Tanggal kunci

| Tanggal | Acara |
|---|---|
| 1 Dec 2026 | Build window dibuka — hanya fitur yang dibangun sejak tanggal ini yang dihitung |
| **12 Dec 2026, 23:59 UTC** | Batas klaim CoinGecko API Analyst gratis (form akses) |
| **15 Dec 2026** | Build window ditutup — submit sebelum tanggal ini |
| 22 Dec 2026 | Pengumuman hasil |
| 31 Dec 2026 | Akses Analyst gratis berakhir |

## Catatan hadiah (konteks, bukan syarat)

USDC hanya untuk juara 1–3 ($3,000 / $2,000 / $1,250). Total 8 Seeker + paket Analyst dibagikan ke 5 peringkat teratas; device dan plan tidak bisa diuangkan. Pemenang menyelesaikan KYC dengan Solana Mobile sebelum payout.
