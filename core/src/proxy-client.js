// Client for the TapLunas proxy server (server/src/index.js).
// The CoinGecko API key lives only on the server — this client never sends
// or stores one. All calls are plain fetch; pass the server base URL in.
// Endpoints (verified against server/src/index.js, 5 Dec 2026):
//   GET  /health
//   GET  /api/price?ids=solana,usd-coin&vs=idr,usd
//   POST /api/quote            { amountIdr, payToken: 'SOL' | 'USDC' }
//   GET  /api/quote/:id
//   GET  /api/liquidity/:mint
//   POST /api/payments/watch  { reference, recipient }
//   GET  /api/payments/:reference/status   -> 'pending' | 'found' | 'unknown'

export const LIQUIDITY_WARNING_USD = 10_000; // same threshold as the server
export const QUOTE_TTL_SECONDS = 60;

export function createProxyClient(baseUrl, { fetchImpl = fetch, timeoutMs = 10_000 } = {}) {
  const base = String(baseUrl || '').replace(/\/+$/, '');
  if (!base) throw new Error('proxy base URL is required (EXPO_PUBLIC_PROXY_URL)');

  async function request(path, { method = 'GET', body } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(`${base}${path}`, {
        method,
        signal: controller.signal,
        headers: body ? { 'content-type': 'application/json' } : {},
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || `proxy request failed: ${res.status} ${path}`);
      }
      return json;
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    health: () => request('/health'),
    getPrices: (ids = 'solana,usd-coin', vs = 'idr,usd') =>
      request(`/api/price?ids=${encodeURIComponent(ids)}&vs=${encodeURIComponent(vs)}`),
    createQuote: (amountIdr, payToken) =>
      request('/api/quote', { method: 'POST', body: { amountIdr, payToken } }),
    getQuote: (quoteId) => request(`/api/quote/${encodeURIComponent(quoteId)}`),
    checkLiquidity: (mint) => request(`/api/liquidity/${encodeURIComponent(mint)}`),
    watchPayment: (reference, recipient) =>
      request('/api/payments/watch', { method: 'POST', body: { reference, recipient } }),
    getPaymentStatus: (reference) =>
      request(`/api/payments/${encodeURIComponent(reference)}/status`),
  };
}

/** Plain-language liquidity verdict for the merchant screen. */
export function liquidityVerdict(check) {
  if (!check || check.topPoolLiquidityUsd == null) {
    return { level: 'unknown', text: 'Likuiditas belum bisa dicek — lanjutkan dengan hati-hati.' };
  }
  // Server sends `warning` already; compute it from the same threshold when absent.
  const warning = check.warning ?? Number(check.topPoolLiquidityUsd) < LIQUIDITY_WARNING_USD;
  if (warning) {
    return {
      level: 'thin',
      text: `Likuiditas pool terbesar hanya $${Number(check.topPoolLiquidityUsd).toLocaleString('en-US')} — terlalu tipis, tolak token ini sebelum transaksi.`,
    };
  }
  return {
    level: 'ok',
    text: `Likuiditas pool terbesar $${Number(check.topPoolLiquidityUsd).toLocaleString('en-US')} — aman diterima.`,
  };
}
