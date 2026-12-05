// Pure helpers for SettleScan — no I/O here, so they are trivially unit-testable.

export const QUOTE_TTL_MS = 60_000;
export const PRICE_CACHE_TTL_MS = 30_000;
export const LIQUIDITY_WARNING_USD = 10_000;

/** Token amount for a fiat (IDR) amount at a given IDR-per-token rate. */
export function computeTokenAmount(amountIdr, rateIdrPerToken) {
  const amount = Number(amountIdr);
  const rate = Number(rateIdrPerToken);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('amountIdr must be a positive number');
  }
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('rateIdrPerToken must be a positive number');
  }
  return amount / rate;
}

/** True when `expiresAt` (ms epoch or Date) is at/before `now` (ms epoch). */
export function isExpired(expiresAt, now = Date.now()) {
  const exp = expiresAt instanceof Date ? expiresAt.getTime() : Number(expiresAt);
  if (!Number.isFinite(exp)) return true;
  return now >= exp;
}

/** Pull a single rate out of a CoinGecko /simple/price response body. */
export function extractRate(priceJson, coinId, currency = 'idr') {
  const value = priceJson?.[coinId]?.[currency];
  const rate = Number(value);
  return Number.isFinite(rate) && rate > 0 ? rate : null;
}

/**
 * Build a locked quote object. Pure: caller supplies id + clock.
 * expiresAt is returned as an ISO string for the API, expiry math uses ms.
 */
export function buildQuote({ amountIdr, payToken, rateIdrPerToken, quoteId, now = Date.now(), ttlMs = QUOTE_TTL_MS }) {
  const tokenAmount = computeTokenAmount(amountIdr, rateIdrPerToken);
  const expiresAtMs = now + ttlMs;
  return {
    quoteId,
    amountIdr: Number(amountIdr),
    payToken,
    tokenAmount,
    rateIdrPerToken: Number(rateIdrPerToken),
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(expiresAtMs).toISOString(),
    expiresAtMs,
  };
}

/** Public view of a stored quote: internal ms field removed, status added. */
export function quoteStatus(quote, now = Date.now()) {
  if (!quote) return null;
  const { expiresAtMs, ...rest } = quote;
  return { ...rest, status: isExpired(expiresAtMs, now) ? 'expired' : 'active' };
}
