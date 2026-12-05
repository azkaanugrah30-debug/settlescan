# SettleScan — Demo Video Script (≤ 3 minutes)

**Format:** YouTube / Loom / X, public link. Max 3:00 — target cut: **2:55**.
**Devices:** Two Android phones (Merchant + Customer) if available — or ONE phone using the one-phone path below. Fake Wallet on devnet (or a real wallet on Seeker/Android).
**Before recording:** Devnet SOL funded in the customer wallet (faucet.solana.com) · devnet USDC in the customer wallet (faucet.circle.com → Solana Devnet) · proxy server running · CoinGecko rate reachable · notifications unmuted, volume up (the notification sound is part of the story) · screen-record both phones if possible, edit side-by-side for the confirmation moment.
**⚠️ Phantom cold start (proven on the recording device):** Phantom only starts its Mobile Wallet Adapter connection server on a cold start. **Force-close Phantom from Recents immediately before every Connect / sign take**, or the connection is refused. Do this off-camera, right before Segment 3.
**Narration:** English (script below). Production notes are in [brackets].

---

## One-phone recording path (single device plays both roles)

- **Segment 2 (merchant):** Merchant tab → type **Rp150,000** → **Create Bill** → the QR appears → tap **Share payment link** → **Copy** the link.
- **Segment 3 (customer):** Pay tab → **Paste** the payment link → payment details open (amount, CoinGecko rate, liquidity) → force-close Phantom from Recents (off-camera beat) → tap **Pay now** → approve in Phantom.
- **Segment 4 (payoff):** The same phone shows the bill status flip to **Paid!**, the payment notification drops in, and the Receipts tab holds the digital receipt — amount, token, CoinGecko rate, signature. One device proves the whole loop: bill → pay → notified → receipt.
- If a second phone is available, prefer the two-phone version in the segments below (merchant and customer notifications side by side is the stronger shot).

---

## Segment 1 — Hook + why this app exists · 0:00–0:30

**The hook (first 5 seconds — no logo, no intro, straight into the pain)**
- Close-up: a customer at a warung counter says "Sudah saya kirim ya" ("Just sent it") and walks away. The merchant stares at their phone — nothing. No sound, no notification, no proof.
- Freeze on the merchant's face. On-screen text: **"Sent" ≠ paid.**

**Narration (EN)**
> "He said 'sent'. But the merchant's phone says… nothing. No beep. No notification. No proof the money ever arrived. This warung prices in rupiah, its customers pay in crypto — different tokens, a moving exchange rate, and afterwards the merchant has to check a block explorer by hand just to know if they got paid. That's why we built SettleScan."

[Hook in the first 5 seconds: the contrast between "sent" and the merchant's empty phone. Then why this app exists: (1) prices are in Rupiah but customers hold different tokens, (2) rates move, (3) there is no proof of payment. No features yet — features start in segment 2.]

---

## Segment 2 — Merchant creates the bill · 0:30–1:20

**Shot list** *(this segment doubles as the "how to use it — merchant side" tutorial; keep each tap readable, add small numbered captions 1-2-3 on screen)*
- Merchant phone: open SettleScan → tap **Merchant Mode** → type **Rp150,000** → choose **USDC** → tap **Create Bill**.
- Screen shows the USDC amount + "Rate locked" countdown starting at 60 seconds. CoinGecko attribution visible on the price screen — keep it in frame.
- Merchant screen: QR code large on its card, with the locked rate and countdown under it, plus the **Share payment link** button.

**Narration (EN)**
> "The merchant just types the rupiah price. SettleScan gets a live rate from CoinGecko and locks it for sixty seconds — the price the customer signs is the price the merchant quoted. One Solana Pay request is now live, as a QR code — and as a shareable payment link."

[Make sure the CoinGecko attribution is visible for at least 2 seconds. Show the locked-rate countdown — this is the proof of "CoinGecko at work", not just a price sticker.]

---

## Segment 3 — Customer scans and signs · 1:20–2:10

**Shot list** *(this is the "how to scan" tutorial — film it as explicit steps with numbered captions)*
- Customer phone: open SettleScan → tap **Pay** → tap **Scan the merchant's QR**.
- Camera opens → customer points it at the merchant's QR code (hold both phones steady, QR fills the frame for 1 second) → the app reads it automatically, no button press.
- Payment details open, including the token's CoinGecko liquidity info.
- Close-up of the payment details in plain language: Rp150,000 · 8.16 USDC · the CoinGecko rate used.
- Customer taps Connect → wallet (Mobile Wallet Adapter) → Sign.
- Merchant screen status: *waiting for payment…*

**Narration (EN)**
> "The customer scans one QR code. Everything is in plain language — the rupiah price, the USDC amount, the exact CoinGecko rate, and a liquidity check on the token from CoinGecko's onchain data, shown before signing. Connect, sign through Mobile Wallet Adapter — done. No addresses copied, nothing pasted."

[This is the segment judges score for the wallet flow. Record it uncut, from the scan until the signature completes. If the camera scan misbehaves on a take, use the fallback plan below — don't burn time forcing retakes.]

---

## Segment 4 — Notification + receipt · 2:10–2:40

**Shot list**
- Merchant phone: status flips to **Paid!** → **the notification moment (the payoff of the whole video)**: a notification drops in: "💰 Payment received — Rp150,000 · 8.16 USDC · finalized on Solana" + notification sound (let the sound play, don't talk over it).
- Customer phone: notification + digital receipt in the history — fiat amount, token paid, CoinGecko rate at payment time, transaction signature.
- Both phones side by side in one frame, both showing confirmation.

**Narration (EN)**
> "The payment is tracked on-chain by its Solana Pay reference — and the second it's finalized, both phones know. The merchant hears it and sees it: paid, in full, in USDC. The customer gets a real receipt — amount, rate, transaction signature — not a screenshot of a wallet. That moment — *lunas*, settled — is the product."

[Leave 1 second of silence after the notification sound before the narration comes in. The word "lunas" is the emotional close of the demo; don't bury it under music.]

---

## Segment 5 — Recap + close · 2:40–3:00

**Shot list**
- Merchant phone: Receipts screen — total received in Rupiah, list of receipts.
- End card: SettleScan logo, "Built with CoinGecko API × Solana Mobile", repo + APK link.

**Narration (EN)**
> "Every payment lands in one history: what was received, in rupiah and USDC, with the rate that was used. SettleScan — scan, pay with crypto, settled in USDC, with a receipt the second it lands. Built on CoinGecko data and Solana Mobile."

[Hold the end card for 3 seconds so the repo link is readable. Check the total runtime again before uploading: it must be ≤ 3:00.]

---

## Fallback plan — if the camera scan fails during recording

1. **Use the payment link.** The merchant taps "Share payment link" and sends the same Solana Pay URL to the customer (e.g. via WhatsApp); the customer pastes it in the Pay screen ("Paste from clipboard" or manual entry). Everything after that is the identical flow.
2. **Do not fake the scan.** Judges install the APK and test the wallet flow themselves — an honest link take beats a staged scan.
3. Keep one uncut take of whichever intake worked, from bill creation to finalized, in the raw footage as proof of the end-to-end flow.

## Pre-upload checklist (video only)

- [ ] Runtime ≤ 3:00
- [ ] Hook lands in the first 5 seconds ("sent" ≠ paid) and the why is explained before any feature
- [ ] How-to-scan steps are readable (numbered captions, QR fills the frame)
- [ ] Wallet flow visible end-to-end (connect + sign, no cuts in Segment 3)
- [ ] Notification moment on BOTH phones after payment, sound audible
- [ ] CoinGecko attribution visible in Segment 2
- [ ] Notification moment audible (register sound not mixed out)
- [ ] Link is public / anyone-with-the-link can view
