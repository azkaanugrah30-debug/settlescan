// Payment status machine + digital receipt + notification texts.
// Statuses follow the concept doc: waiting -> detected -> finalized.
// The proxy reports 'pending' (not found yet) or 'found' (finalized on-chain);
// 'detected' is the app-side state between first sighting and finalization.

export const PAYMENT_TIMEOUT_MS = 5 * 60_000; // give up watching after 5 min
export const QUOTE_TTL_MS = 60_000;

export const PAYMENT_STATES = ['waiting', 'detected', 'finalized', 'failed', 'timeout'];

/** Next state given the current state and an event. Terminal states stick. */
export function nextPaymentStatus(current, event) {
  if (current === 'finalized' || current === 'failed' || current === 'timeout') return current;
  switch (event) {
    case 'detected': return current === 'waiting' ? 'detected' : current;
    case 'finalized': return 'finalized';
    case 'failed': return 'failed';
    case 'timeout': return current === 'waiting' || current === 'detected' ? 'timeout' : current;
    default: return current;
  }
}

export function isTerminal(status) {
  return status === 'finalized' || status === 'failed' || status === 'timeout';
}

/** Seconds left on a 60s rate lock; 0 when expired. */
export function quoteSecondsLeft(quote, now = Date.now()) {
  if (!quote?.expiresAt) return 0;
  return Math.max(0, Math.ceil((new Date(quote.expiresAt).getTime() - now) / 1000));
}

export function explorerUrl(signature, cluster = 'devnet') {
  const base = `https://explorer.solana.com/tx/${encodeURIComponent(signature)}`;
  return cluster === 'mainnet-beta' ? base : `${base}?cluster=${encodeURIComponent(cluster)}`;
}

export function formatIdr(amountIdr) {
  return `Rp${Number(amountIdr).toLocaleString('id-ID')}`;
}

/**
 * Digital receipt — the same object feeds the customer receipt screen,
 * the history list, and both notifications. Rate printed is the locked
 * CoinGecko rate actually used, never a re-fetched one.
 */
export function buildReceipt({ amountIdr, payToken, tokenAmount, rateIdrPerToken, signature, reference, cluster = 'devnet', createdAt = new Date().toISOString() }) {
  if (!signature) throw new Error('signature is required for a receipt');
  const tokenText = `${Number(tokenAmount).toLocaleString('en-US', { maximumFractionDigits: 9 })} ${payToken}`;
  return {
    amountIdr: Number(amountIdr),
    amountIdrText: formatIdr(amountIdr),
    payToken,
    tokenAmount: Number(tokenAmount),
    tokenText,
    rateIdrPerToken: Number(rateIdrPerToken),
    rateText: `1 ${payToken} = ${formatIdr(Math.round(rateIdrPerToken))}`,
    signature,
    reference,
    explorerUrl: explorerUrl(signature, cluster),
    createdAt,
    attribution: 'Data by CoinGecko',
  };
}

export function merchantNotification(receipt) {
  return {
    title: 'Pembayaran diterima',
    body: `${receipt.amountIdrText} diterima — ${receipt.tokenText} · finalized`,
    sound: 'cash-register',
  };
}

export function customerNotification(receipt) {
  return {
    title: 'Pembayaran lunas',
    body: `${receipt.amountIdrText} dibayar (${receipt.tokenText}) · struk tersimpan`,
    receipt,
  };
}

export function dailyRecapNotification({ totalIdr, totalUsdc, count }) {
  return {
    title: 'Rekap hari ini',
    body: `${count} pembayaran · ${formatIdr(totalIdr)} · ${Number(totalUsdc).toLocaleString('en-US', { maximumFractionDigits: 2 })} USDC`,
  };
}
