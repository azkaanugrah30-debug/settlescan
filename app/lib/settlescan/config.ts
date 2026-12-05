import { ClusterNetwork } from '@/components/cluster/cluster-network'

/**
 * SettleScan configuration.
 *
 * The CoinGecko API key NEVER lives in the app. All CoinGecko data is
 * fetched through the SettleScan server proxy (see server/ in this repo),
 * which is the only place the key exists.
 */
export const SETTLESCAN_SERVER_URL =
  process.env.EXPO_PUBLIC_SETTLESCAN_SERVER_URL ?? 'http://10.0.2.2:8787'

export const COINGECKO_ATTRIBUTION = 'Data by CoinGecko'

/** USDC mint per cluster. Devnet mint is the Circle devnet USDC. */
export function usdcMint(network: ClusterNetwork): string {
  return network === ClusterNetwork.Mainnet
    ? 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
    : '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'
}

export const USDC_DECIMALS = 6

export type PayToken = 'SOL' | 'USDC'
