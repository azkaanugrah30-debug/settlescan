# SettleScan Server

Backend proxy for the SettleScan hackathon app (CoinGecko API × Solana Mobile).
The CoinGecko API key lives **only here** — never in the mobile app/APK and never in git.

## Run

```bash
cp .env.example .env   # fill in COINGECKO_API_KEY (optional; public API works without it)
npm install
npm start              # http://localhost:8787
npm test               # unit tests (node:test, mocked fetch)
```

## Env

| Var | Default | Notes |
|---|---|---|
| `COINGECKO_API_KEY` | _(empty)_ | Demo/pro key. Empty = public `api.coingecko.com`, no key header, lower limits. |
| `COINGECKO_API_TIER` | `demo` | `demo` → `api.coingecko.com` + `x-cg-demo-api-key`; `pro` → `pro-api.coingecko.com` + `x-cg-pro-api-key`. |
| `SOLANA_RPC_URL` | `https://api.devnet.solana.com` | RPC used by the payment watcher. |
| `PORT` | `8787` | |

## Endpoints

| Method & path | Description |
|---|---|
| `GET /health` | `{ ok, service, time }` liveness check. |
| `GET /api/price?ids=solana,usd-coin&vs=idr,usd` | Proxy of CoinGecko `/simple/price`, cached 30 s. Includes `attribution: "Data by CoinGecko"`. |
| `POST /api/quote` `{amountIdr, payToken: "SOL"\|"USDC"}` | Converts IDR → token at the live CoinGecko IDR rate, locks the rate for **60 s**. Returns `{quoteId, amountIdr, payToken, tokenAmount, rateIdrPerToken, expiresAt}`. |
| `GET /api/quote/:id` | Stored quote plus `status: "active" \| "expired"` (404 if unknown). |
| `GET /api/liquidity/:mint` | CoinGecko onchain top pools for a Solana mint: `{poolCount, topPoolLiquidityUsd, warning}` — `warning` when top pool < $10,000. On API failure returns a graceful `{warning: null, note}` instead of an error. |
| `POST /api/payments/watch` `{reference, recipient}` | Registers a Solana Pay `reference` (base58) to watch, in-memory. |
| `GET /api/payments/:reference/status` | Checks the chain with `findReference` (`@solana/pay`): `found` (+ signature) / `pending` / `unknown` (RPC failure never crashes). |

State (quotes, watches, price cache) is in-memory by design for the hackathon build — restart clears it.
