import { SETTLESCAN_SERVER_URL } from './config'
import type { PayToken } from './config'

export interface Quote {
  quoteId: string
  amountIdr: number
  payToken: PayToken
  tokenAmount: number
  rateIdrPerToken: number
  expiresAt: string
  status?: 'active' | 'expired'
  attribution: string
}

export interface Liquidity {
  mint: string
  poolCount: number | null
  topPoolLiquidityUsd: number | null
  warning: boolean | null
  note?: string
  attribution: string
}

export type PaymentStatus =
  | { reference: string; status: 'found'; signature: string }
  | { reference: string; status: 'pending' | 'unknown'; note?: string }

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${SETTLESCAN_SERVER_URL}${path}`, {
    headers: { 'content-type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    throw new Error(`SettleScan server ${res.status} on ${path}`)
  }
  return (await res.json()) as T
}

/** Live prices from CoinGecko via our proxy. Response shape mirrors the server. */
export function fetchPrices(ids = 'solana,usd-coin', vs = 'idr,usd') {
  return request<{ prices: Record<string, Record<string, number>>; attribution: string }>(
    `/api/price?ids=${encodeURIComponent(ids)}&vs=${encodeURIComponent(vs)}`,
  )
}

/** Lock a fiat -> token quote for 60 seconds on the server. */
export function createQuote(amountIdr: number, payToken: PayToken) {
  return request<Quote>('/api/quote', {
    method: 'POST',
    body: JSON.stringify({ amountIdr, payToken }),
  })
}

/** Liquidity check for a Solana token mint (CoinGecko onchain top pools). */
export function fetchLiquidity(mint: string) {
  return request<Liquidity>(`/api/liquidity/${encodeURIComponent(mint)}`)
}

/** Register a payment reference so the server can watch for it. */
export function watchPayment(reference: string, recipient: string) {
  return request<{ status: string }>('/api/payments/watch', {
    method: 'POST',
    body: JSON.stringify({ reference, recipient }),
  })
}

/** Poll whether a transaction carrying `reference` has been finalized. */
export function fetchPaymentStatus(reference: string) {
  return request<PaymentStatus>(`/api/payments/${encodeURIComponent(reference)}/status`)
}
