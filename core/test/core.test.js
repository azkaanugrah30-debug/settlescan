import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPaymentUrl, parsePaymentUrl, newReference, formatAmount, isBase58 } from '../src/solana-pay.js';
import { createProxyClient, liquidityVerdict } from '../src/proxy-client.js';
import {
  nextPaymentStatus, isTerminal, quoteSecondsLeft, buildReceipt,
  merchantNotification, customerNotification, explorerUrl,
} from '../src/receipt.js';

// A fixed, valid-looking base58 public key (44 chars) for deterministic tests.
const RECIPIENT = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVZRde1P';
const MINT_USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

test('Solana Pay URL round-trips, and the same URL serves NFC and QR', () => {
  const reference = newReference(new Uint8Array(32).fill(7));
  assert.ok(isBase58(reference));
  const url = buildPaymentUrl({
    recipient: RECIPIENT,
    amount: 9.24,
    reference,
    label: 'TapLunas',
    message: 'Pembayaran Rp150.000',
    splToken: MINT_USDC,
  });
  assert.ok(url.startsWith(`solana:${RECIPIENT}?`));
  const parsed = parsePaymentUrl(url);
  assert.equal(parsed.recipient, RECIPIENT);
  assert.equal(parsed.amount, 9.24);
  assert.equal(parsed.reference, reference);
  assert.equal(parsed.splToken, MINT_USDC);
  assert.equal(parsed.label, 'TapLunas');
});

test('quote math matches the server: Rp160.000 at Rp16.000/USDC is 10 USDC', () => {
  assert.equal(formatAmount(160000 / 16000), '10');
  assert.equal(formatAmount(150000 / 16233.7).slice(0, 6), '9.2400'.slice(0, 6));
});

test('payment status machine: waiting -> detected -> finalized, terminal sticks', () => {
  assert.equal(nextPaymentStatus('waiting', 'detected'), 'detected');
  assert.equal(nextPaymentStatus('detected', 'finalized'), 'finalized');
  assert.equal(nextPaymentStatus('finalized', 'timeout'), 'finalized');
  assert.equal(nextPaymentStatus('waiting', 'timeout'), 'timeout');
  assert.ok(isTerminal('finalized'));
  assert.ok(!isTerminal('waiting'));
});

test('quote countdown: 60s lock, 0 when expired', () => {
  const now = Date.now();
  const quote = { expiresAt: new Date(now + 60_000).toISOString() };
  assert.equal(quoteSecondsLeft(quote, now), 60);
  assert.equal(quoteSecondsLeft(quote, now + 61_000), 0);
});

test('receipt + notifications carry the locked rate and the explorer link', () => {
  const receipt = buildReceipt({
    amountIdr: 150000, payToken: 'USDC', tokenAmount: 9.24,
    rateIdrPerToken: 16233.7, signature: '5'.repeat(88), reference: RECIPIENT,
  });
  assert.equal(receipt.amountIdrText, 'Rp150.000');
  assert.equal(receipt.rateText, '1 USDC = Rp16.234');
  assert.equal(explorerUrl(receipt.signature), `https://explorer.solana.com/tx/${'5'.repeat(88)}?cluster=devnet`);
  assert.match(merchantNotification(receipt).body, /Rp150\.000 diterima/);
  assert.match(customerNotification(receipt).body, /struk tersimpan/);
});

test('proxy client calls the server endpoints with no API key', async () => {
  const seen = [];
  const fakeFetch = async (url, opts) => {
    seen.push({ url, method: opts?.method, headers: opts?.headers });
    return { ok: true, json: async () => ({ ok: true }) };
  };
  const client = createProxyClient('http://localhost:8787/', { fetchImpl: fakeFetch });
  await client.createQuote(150000, 'USDC');
  await client.getPaymentStatus(RECIPIENT);
  assert.equal(seen[0].url, 'http://localhost:8787/api/quote');
  assert.equal(seen[1].url, `http://localhost:8787/api/payments/${RECIPIENT}/status`);
  for (const call of seen) {
    assert.ok(!JSON.stringify(call.headers || {}).toLowerCase().includes('coingecko'));
  }
});

test('liquidity verdict: thin pool warns, deep pool passes, unknown is honest', () => {
  assert.equal(liquidityVerdict({ topPoolLiquidityUsd: 500 }).level, 'thin');
  assert.equal(liquidityVerdict({ topPoolLiquidityUsd: 250000 }).level, 'ok');
  assert.equal(liquidityVerdict({ topPoolLiquidityUsd: null }).level, 'unknown');
});
