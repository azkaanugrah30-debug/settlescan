import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeTokenAmount, isExpired, extractRate, buildQuote, quoteStatus, QUOTE_TTL_MS } from '../src/lib.js';

test('computeTokenAmount divides IDR by the IDR-per-token rate', () => {
  assert.equal(computeTokenAmount(150_000, 150_000), 1);
  assert.equal(computeTokenAmount(150_000, 16_000), 9.375); // e.g. USDC at Rp16.000
  assert.throws(() => computeTokenAmount(0, 16_000), /positive/);
  assert.throws(() => computeTokenAmount(150_000, 0), /positive/);
});

test('isExpired honours the boundary', () => {
  const now = 1_700_000_000_000;
  assert.equal(isExpired(now + 1, now), false);
  assert.equal(isExpired(now, now), true);
  assert.equal(isExpired(now - 1, now), true);
  assert.equal(isExpired(new Date(now + 1000), now), false);
  assert.equal(isExpired('not-a-date', now), true);
});

test('quote built from a mocked CoinGecko price locks the rate for 60 seconds', async () => {
  // Mock the CoinGecko /simple/price call the server would make.
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.match(String(url), /simple\/price/);
    return { ok: true, json: async () => ({ solana: { idr: 3_000_000, usd: 185 } }) };
  };
  try {
    const res = await globalThis.fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=idr');
    const prices = await res.json();

    const rate = extractRate(prices, 'solana', 'idr');
    assert.equal(rate, 3_000_000);
    assert.equal(extractRate(prices, 'solana', 'eur'), null);

    const t0 = 1_700_000_000_000;
    const quote = buildQuote({ amountIdr: 150_000, payToken: 'SOL', rateIdrPerToken: rate, quoteId: 'q-test', now: t0 });
    assert.equal(quote.tokenAmount, 0.05);
    assert.equal(quote.rateIdrPerToken, 3_000_000);
    assert.equal(quote.expiresAt, new Date(t0 + QUOTE_TTL_MS).toISOString());

    // Active inside the lock window, expired after it.
    assert.equal(quoteStatus(quote, t0 + QUOTE_TTL_MS - 1).status, 'active');
    assert.equal(quoteStatus(quote, t0 + QUOTE_TTL_MS).status, 'expired');
    assert.equal(quoteStatus(quote, t0 + QUOTE_TTL_MS + 60_000).status, 'expired');
    // Internal bookkeeping field must not leak into the API view.
    assert.equal('expiresAtMs' in quoteStatus(quote, t0), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('USDC quote: Rp160.000 at Rp16.000/USDC is exactly 10 USDC', () => {
  const quote = buildQuote({ amountIdr: 160_000, payToken: 'USDC', rateIdrPerToken: 16_000, quoteId: 'q-usdc', now: 0 });
  assert.equal(quote.tokenAmount, 10);
});
