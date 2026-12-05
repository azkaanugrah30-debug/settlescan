# SettleScan — Demo Video Script (≤ 3 minutes)

**Format:** YouTube / Loom / X, public link. Max 3:00 — target cut: **2:55**.
**Devices:** Two physical Android phones (Merchant + Customer) for the NFC tap; Fake Wallet on devnet (or a real wallet on Seeker/Android). Record the QR fallback take as insurance (see Fallback Plan).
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
- Customer offers a long-tail token → app runs the liquidity check → warning/result shown ("liquidity too thin — pay with SOL or USDC instead"), then customer picks USDC.
- Merchant screen: QR code large + "Tap a phone here" NFC state animating.

**Narration (EN)**
> "The merchant just types the rupiah price. SettleScan gets a live rate from CoinGecko and locks it for sixty seconds — the price the customer signs is the price the merchant quoted. The customer wants to pay with a long-tail token, so SettleScan checks its biggest CoinGecko pool first. Too thin — so it says so *before* the transaction, not after a stuck settlement. They settle in USDC instead. One Solana Pay request is now live — as a QR code, and broadcast over NFC."

`[ID: Pastikan logo/atribusi CoinGecko terlihat minimal 2 detik. Tunjukkan countdown kurs terkunci — ini bukti "CoinGecko at work", bukan sekadar tempelan harga.]`

---

## Segment 3 — Customer taps / scans and signs · 1:20–2:10

**Shot list**
- Two phones come together — customer taps their phone against the merchant phone (NFC). Customer app opens with the payment details.
- Close-up of payment details in plain language: Rp150.000 · 9.24 USDC · the CoinGecko rate used · estimated fee.
- Customer taps Connect → wallet (Mobile Wallet Adapter) → Sign.
- Merchant screen status animates: *waiting → detected → …*

**Narration (EN)**
> "The customer taps their phone against the merchant's. The same Solana Pay request that was in the QR code arrives over NFC. Everything is in plain language — the rupiah price, the USDC amount, the exact CoinGecko rate, the fee. Connect, sign through Mobile Wallet Adapter — done. No addresses copied, nothing pasted."

`[ID: Ini segmen yang dinilai juri untuk wallet flow. Rekam tanpa cut dari tap sampai tanda tangan selesai. Jika NFC gagal saat take, langsung pakai rencana fallback di bawah — jangan paksa take berulang.]`

---

## Segment 4 — Notification + receipt · 2:10–2:40

**Shot list**
- Merchant phone: status flips to **finalized** → notification drops in: "Rp150.000 received — 9.24 USDC · finalized" + register sound (let the sound play, don't talk over it).
- Customer phone: notification + digital receipt opens — fiat amount, token paid, CoinGecko rate at payment time, transaction signature, explorer link.
- Both phones side by side in one frame, both showing confirmation.

**Narration (EN)**
> "The payment is tracked on-chain by its Solana Pay reference — and the second it's finalized, both phones know. The merchant hears it and sees it: paid, in full, in USDC. The customer gets a real receipt — amount, rate, transaction signature — not a screenshot of a wallet. That moment — *lunas* — is the product."

`[ID: Jeda 1 detik setelah bunyi notifikasi sebelum narasi masuk. Kata "lunas" adalah penutup emosional demo; jangan ditimpa musik.]`

---

## Segment 5 — Recap + close · 2:40–3:00

**Shot list**
- Merchant phone: end-of-day recap notification / history screen — today's total in Rupiah + USDC, list of receipts.
- End card: SettleScan logo, "Built with CoinGecko API × Solana Mobile", repo + APK link.

**Narration (EN)**
> "At the end of the day, the merchant gets one recap: everything received, in rupiah and USDC. SettleScan — tap, pay with any token, settled in USDC, with a receipt the second it lands. Built on CoinGecko data and Solana Mobile."

`[ID: End card tahan 3 detik supaya link repo terbaca. Total durasi cek lagi sebelum upload: wajib ≤ 3:00.]`

---

## Fallback plan — if NFC fails during recording

NFC is the one segment that depends on two specific physical phones behaving. Protect the shoot:

1. **Pre-record a QR take of Segment 3** in the same session, same lighting: customer scans the QR code instead of tapping. The narration line "arrives over NFC" becomes: *"The customer scans the QR code — the exact same Solana Pay request the tap would have carried."* Everything after the scan is identical.
2. **Do not fake the tap.** If the tap doesn't trigger on the day, cut to the QR take — judges install the APK and test the wallet flow themselves, and the QR flow is the same code path after delivery of the URL.
3. **Emulator note:** if any segment must be re-shot on an emulator with the Fake Wallet, it is QR-only by definition — use the QR take and mention NFC as the on-device path in one line, exactly as scripted above.
4. Keep one uncut take of whichever transport worked, from request creation to finalized, in the raw footage — if the listing/Q&A ever asks for proof, that take is it.

## Pre-upload checklist (video only)

- [ ] Runtime ≤ 3:00
- [ ] Wallet flow visible end-to-end (connect + sign, no cuts in Segment 3)
- [ ] CoinGecko attribution visible in Segment 2
- [ ] Notification moment audible (register sound not mixed out)
- [ ] Link is public / anyone-with-the-link can view
