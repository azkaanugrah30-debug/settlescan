# SettleScan — Demo Video Script (≤ 3 minutes)

**Format:** YouTube / Loom / X, public link. Max 3:00 — target cut: **2:55**.
**Devices:** Two Android phones (Merchant + Customer), or one phone plus an emulator; Fake Wallet on devnet (or a real wallet on Seeker/Android).
**Before recording:** Devnet SOL funded in the customer wallet · proxy server running · CoinGecko rate reachable · both phones' notifications unmuted, volume up (the register sound is part of the story) · screen-record both phones if possible, edit side-by-side for the confirmation moment.
**Narration:** English (script below). Indonesian production notes are marked `[ID]`.

---

## Segment 1 — The Problem · 0:00–0:30

**Shot list**
- Close-up: a small coffee stall / warung counter, a price board in Rupiah.
- Customer opens a wallet showing several different tokens (SOL, USDC, a long-tail token).
- Merchant shaking their head at a block explorer on a laptop — cut away quickly.

**Narration (EN)**
> "This warung prices in rupiah. Its customers hold crypto — but never the same token, and never the one on the price board. And when a crypto payment does go through, there's no beep, no receipt, no moment that says: paid. The merchant has to go check a block explorer by hand. SettleScan fixes all three."

`[ID: Tekankan 3 masalah sesuai urutan: token tidak seragam, kurs tidak pasti, tidak ada bukti "lunas". Jangan sebut fitur dulu.]`

---

## Segment 2 — Merchant creates the bill · 0:30–1:20

**Shot list**
- Merchant phone: open SettleScan → Merchant mode → type **Rp150.000**.
- Screen shows USDC amount + "Rate locked · 0:60" countdown starting. CoinGecko attribution visible on the price screen — keep it in frame.
- Merchant screen: QR code large on its card, with the locked rate and countdown under it, plus the "share payment link" button.

**Narration (EN)**
> "The merchant just types the rupiah price. SettleScan gets a live rate from CoinGecko and locks it for sixty seconds — the price the customer signs is the price the merchant quoted. One Solana Pay request is now live, as a QR code — and as a shareable payment link."

`[ID: Pastikan logo/atribusi CoinGecko terlihat minimal 2 detik. Tunjukkan countdown kurs terkunci — ini bukti "CoinGecko at work", bukan sekadar tempelan harga.]`

---

## Segment 3 — Customer scans and signs · 1:20–2:10

**Shot list**
- Customer opens SettleScan → Pay → scans the merchant's QR code. Payment details open, including the token's CoinGecko liquidity info.
- Close-up of payment details in plain language: Rp150.000 · 9.24 USDC · the CoinGecko rate used.
- Customer taps Connect → wallet (Mobile Wallet Adapter) → Sign.
- Merchant screen status animates: *waiting → detected → …*

**Narration (EN)**
> "The customer scans one QR code. Everything is in plain language — the rupiah price, the USDC amount, the exact CoinGecko rate, and a liquidity check on the token from CoinGecko's onchain data, shown before signing. Connect, sign through Mobile Wallet Adapter — done. No addresses copied, nothing pasted."

`[ID: Ini segmen yang dinilai juri untuk wallet flow. Rekam tanpa cut dari scan sampai tanda tangan selesai. Jika scan kamera bermasalah saat take, pakai rencana fallback di bawah — jangan paksa take berulang.]`

---

## Segment 4 — Notification + receipt · 2:10–2:40

**Shot list**
- Merchant phone: status flips to **finalized** → notification drops in: "Rp150.000 received — 9.24 USDC · finalized" + register sound (let the sound play, don't talk over it).
- Customer phone: notification + digital receipt in the history — fiat amount, token paid, CoinGecko rate at payment time, transaction signature.
- Both phones side by side in one frame, both showing confirmation.

**Narration (EN)**
> "The payment is tracked on-chain by its Solana Pay reference — and the second it's finalized, both phones know. The merchant hears it and sees it: paid, in full, in USDC. The customer gets a real receipt — amount, rate, transaction signature — not a screenshot of a wallet. That moment — *lunas* — is the product."

`[ID: Jeda 1 detik setelah bunyi notifikasi sebelum narasi masuk. Kata "lunas" adalah penutup emosional demo; jangan ditimpa musik.]`

---

## Segment 5 — Recap + close · 2:40–3:00

**Shot list**
- Merchant phone: receipts history screen — total received in Rupiah, list of receipts.
- End card: SettleScan logo, "Built with CoinGecko API × Solana Mobile", repo + APK link.

**Narration (EN)**
> "Every payment lands in one history: what was received, in rupiah and USDC, with the rate that was used. SettleScan — scan, pay with crypto, settled in USDC, with a receipt the second it lands. Built on CoinGecko data and Solana Mobile."

`[ID: End card tahan 3 detik supaya link repo terbaca. Total durasi cek lagi sebelum upload: wajib ≤ 3:00.]`

---

## Fallback plan — if the camera scan fails during recording

1. **Use the payment link.** The merchant taps "Kirim link tagihan" and sends the same Solana Pay URL to the customer (e.g. via WhatsApp); the customer pastes it in the Pay screen ("Tempel dari clipboard" or manual entry). Everything after that is the identical flow.
2. **Do not fake the scan.** Judges install the APK and test the wallet flow themselves — an honest link take beats a staged scan.
3. Keep one uncut take of whichever intake worked, from bill creation to finalized, in the raw footage as proof of the end-to-end flow.

## Pre-upload checklist (video only)

- [ ] Runtime ≤ 3:00
- [ ] Wallet flow visible end-to-end (connect + sign, no cuts in Segment 3)
- [ ] CoinGecko attribution visible in Segment 2
- [ ] Notification moment audible (register sound not mixed out)
- [ ] Link is public / anyone-with-the-link can view
