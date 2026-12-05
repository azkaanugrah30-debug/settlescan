import AsyncStorage from '@react-native-async-storage/async-storage'

export interface Receipt {
  id: string
  kind: 'sent' | 'received'
  token: 'SOL' | 'USDC'
  tokenAmount: string
  amountIdr?: number
  rateIdrPerToken?: number
  counterparty: string
  reference: string
  signature?: string
  createdAt: string
}

const KEY = 'settlescan:receipts'

export async function listReceipts(): Promise<Receipt[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Receipt[]) : []
  } catch {
    return []
  }
}

export async function saveReceipt(receipt: Receipt): Promise<void> {
  const existing = await listReceipts()
  await AsyncStorage.setItem(KEY, JSON.stringify([receipt, ...existing].slice(0, 100)))
}

/** One-line receipt text, shared by the receipt screen and notifications. */
export function formatReceiptLine(r: Receipt): string {
  const fiat = r.amountIdr ? `Rp${r.amountIdr.toLocaleString('en-US')} · ` : ''
  return `${fiat}${r.tokenAmount} ${r.token}`
}
