import 'dotenv/config';
import express from 'express';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { Connection, PublicKey } from '@solana/web3.js';
import { findReference, FindReferenceError } from '@solana/pay';
import {
  PRICE_CACHE_TTL_MS,
  LIQUIDITY_WARNING_USD,
  buildQuote,
  extractRate,
  isExpired,
  quoteStatus,
} from './lib.js';
import { ICON_PNG_BASE64 } from './icon-data.js';

const PORT = Number(process.env.PORT || 8787);
const API_KEY = process.env.COINGECKO_API_KEY || '';
const API_TIER = (process.env.COINGECKO_API_TIER || 'demo').toLowerCase();
const RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
export const ATTRIBUTION = 'Data by CoinGecko';

// --- CoinGecko plumbing -----------------------------------------------------
// pro  -> https://pro-api.coingecko.com/api/v3  + x-cg-pro-api-key
// demo -> https://api.coingecko.com/api/v3      + x-cg-demo-api-key
// none -> https://api.coingecko.com/api/v3      (public, no header)
function coingeckoBase() {
  return API_KEY && API_TIER === 'pro'
    ? 'https://pro-api.coingecko.com/api/v3'
    : 'https://api.coingecko.com/api/v3';
}

function coingeckoHeaders() {
  if (!API_KEY) return {};
  return API_TIER === 'pro'
    ? { 'x-cg-pro-api-key': API_KEY }
    : { 'x-cg-demo-api-key': API_KEY };
}

async function coingeckoFetch(path) {
  const res = await fetch(`${coingeckoBase()}${path}`, {
    headers: { accept: 'application/json', ...coingeckoHeaders() },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`CoinGecko ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

// 30-second in-memory price cache, keyed by "ids|vs".
const priceCache = new Map();

async function getPrices(ids, vs) {
  const cacheKey = `${ids}|${vs}`;
  const hit = priceCache.get(cacheKey);
  if (hit && !isExpired(hit.expiresAtMs)) return hit.data;
  const qs = new URLSearchParams({ ids, vs_currencies: vs });
  const data = await coingeckoFetch(`/simple/price?${qs.toString()}`);
  priceCache.set(cacheKey, { data, expiresAtMs: Date.now() + PRICE_CACHE_TTL_MS });
  return data;
}

// --- App --------------------------------------------------------------------
export const app = express();
app.use(express.json());

const quotes = new Map(); // quoteId -> quote (in-memory, locked for 60s)
const watches = new Map(); // reference -> { reference, recipient, watchedAt, lastStatus }

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'settlescan-server', time: new Date().toISOString() });
});

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'settlescan-server',
    description: 'SettleScan payment server: fiat-priced bills settled in USDC on Solana.',
    health: '/health',
  });
});

// App icon served for wallet identity (Mobile Wallet Adapter fetches
// <identity uri>/favicon.ico when a user connects a wallet).
const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="96" fill="#1B0533"/>
<g fill="none" stroke="#FFFFFF" stroke-width="34" stroke-linecap="round">
<path d="M96 176 V128 a32 32 0 0 1 32-32 h48"/>
<path d="M336 96 h48 a32 32 0 0 1 32 32 v48"/>
<path d="M416 336 v48 a32 32 0 0 1-32 32 h-48"/>
<path d="M176 416 h-48 a32 32 0 0 1-32-32 v-48"/>
</g>
<rect x="112" y="240" width="288" height="32" rx="16" fill="#9945FF"/>
</svg>`;
app.get('/favicon.ico', (_req, res) => {
  res.type('image/png').send(Buffer.from(ICON_PNG_BASE64, 'base64'));
});
app.get('/icon.svg', (_req, res) => {
  res.type('image/svg+xml').send(ICON_SVG);
});

// Android App Links proof for wallet identity verification. Wallets such as
// Phantom fetch this file from the app identity domain
// (https://settlescan-zeta.vercel.app/.well-known/assetlinks.json) to confirm
// that this domain really belongs to the SettleScan Android app. The
// fingerprint below is the SHA-256 of the signing certificate of the APK
// published in this project's GitHub Releases.
const ASSET_LINKS = [
  {
    relation: ['delegate_permission/common.handle_all_urls'],
    target: {
      namespace: 'android_app',
      package_name: 'com.azkaanugrah.settlescan',
      sha256_cert_fingerprints: [
        'BC:77:92:9E:C0:4E:12:17:26:CF:13:02:AA:31:3A:71:11:7E:F1:00:9A:FC:39:9E:BC:49:FD:18:38:F2:40:06',
      ],
    },
  },
];
app.get('/.well-known/assetlinks.json', (_req, res) => {
  res.type('application/json').send(JSON.stringify(ASSET_LINKS));
});

app.get('/api/price', async (req, res) => {
  const ids = String(req.query.ids || 'solana,usd-coin');
  const vs = String(req.query.vs || 'idr,usd');
  try {
    const prices = await getPrices(ids, vs);
    res.json({ prices, attribution: ATTRIBUTION });
  } catch (err) {
    res.status(502).json({ error: 'coingecko_unavailable', note: String(err.message || err), attribution: ATTRIBUTION });
  }
});

const PAY_TOKENS = { SOL: 'solana', USDC: 'usd-coin' };

app.post('/api/quote', async (req, res) => {
  const { amountIdr, payToken } = req.body ?? {};
  const coinId = PAY_TOKENS[String(payToken || '').toUpperCase()];
  if (!coinId) return res.status(400).json({ error: 'payToken must be "SOL" or "USDC"' });
  if (!Number.isFinite(Number(amountIdr)) || Number(amountIdr) <= 0) {
    return res.status(400).json({ error: 'amountIdr must be a positive number' });
  }
  try {
    const prices = await getPrices(coinId, 'idr');
    const rate = extractRate(prices, coinId, 'idr');
    if (!rate) return res.status(502).json({ error: 'rate_unavailable', attribution: ATTRIBUTION });
    const quote = buildQuote({
      amountIdr: Number(amountIdr),
      payToken: String(payToken).toUpperCase(),
      rateIdrPerToken: rate,
      quoteId: randomUUID(),
    });
    quotes.set(quote.quoteId, quote);
    const { expiresAtMs, ...pub } = quote;
    res.status(201).json({ ...pub, attribution: ATTRIBUTION });
  } catch (err) {
    res.status(502).json({ error: 'coingecko_unavailable', note: String(err.message || err), attribution: ATTRIBUTION });
  }
});

app.get('/api/quote/:id', (req, res) => {
  const quote = quotes.get(req.params.id);
  if (!quote) return res.status(404).json({ error: 'quote_not_found' });
  res.json({ ...quoteStatus(quote), attribution: ATTRIBUTION });
});

app.get('/api/liquidity/:mint', async (req, res) => {
  const { mint } = req.params;
  try {
    const json = await coingeckoFetch(`/onchain/networks/solana/tokens/${encodeURIComponent(mint)}/pools`);
    const pools = Array.isArray(json?.data) ? json.data : [];
    const liquidities = pools
      .map((p) => Number(p?.attributes?.reserve_in_usd))
      .filter((n) => Number.isFinite(n));
    const topPoolLiquidityUsd = liquidities.length ? Math.max(...liquidities) : null;
    res.json({
      mint,
      poolCount: pools.length,
      topPoolLiquidityUsd,
      warning: topPoolLiquidityUsd != null ? topPoolLiquidityUsd < LIQUIDITY_WARNING_USD : null,
      attribution: ATTRIBUTION,
    });
  } catch (err) {
    // Graceful fallback: liquidity unknown is not a server crash.
    res.json({
      mint,
      poolCount: null,
      topPoolLiquidityUsd: null,
      warning: null,
      note: `Liquidity check unavailable: ${String(err.message || err)}`,
      attribution: ATTRIBUTION,
    });
  }
});

app.post('/api/payments/watch', (req, res) => {
  const { reference, recipient } = req.body ?? {};
  if (!reference || typeof reference !== 'string') {
    return res.status(400).json({ error: 'reference (base58 string) is required' });
  }
  try {
    // Validate base58 / public-key shape early.
    new PublicKey(reference);
    if (recipient) new PublicKey(recipient);
  } catch {
    return res.status(400).json({ error: 'reference/recipient is not a valid Solana public key' });
  }
  const watch = { reference, recipient: recipient || null, watchedAt: new Date().toISOString(), lastStatus: 'watching' };
  watches.set(reference, watch);
  res.status(201).json({ ...watch, status: 'watching' });
});

app.get('/api/payments/:reference/status', async (req, res) => {
  const { reference } = req.params;
  let pubkey;
  try {
    pubkey = new PublicKey(reference);
  } catch {
    return res.status(400).json({ reference, status: 'unknown', note: 'invalid reference public key' });
  }
  try {
    const connection = new Connection(RPC_URL, 'confirmed');
    const found = await findReference(connection, pubkey, { finality: 'finalized' });
    const status = { reference, status: 'found', signature: found.signature, recipient: watches.get(reference)?.recipient ?? null };
    if (watches.has(reference)) watches.get(reference).lastStatus = 'found';
    res.json(status);
  } catch (err) {
    if (err instanceof FindReferenceError) {
      if (watches.has(reference)) watches.get(reference).lastStatus = 'pending';
      return res.json({ reference, status: 'pending', note: 'No transaction with this reference found yet.' });
    }
    // RPC/network failure must never crash the watcher.
    return res.json({ reference, status: 'unknown', note: `RPC check failed: ${String(err.message || err)}` });
  }
});

app.use((_req, res) => res.status(404).json({ error: 'not_found' }));

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  app.listen(PORT, () => {
    console.log(`settlescan-server listening on http://localhost:${PORT} (coingecko tier: ${API_KEY ? API_TIER : 'public/no-key'}, rpc: ${RPC_URL})`);
  });
}

// Vercel may invoke this module directly as the function entry for
// some routes (notably "/"), so the default export must be the app.
export default app;
