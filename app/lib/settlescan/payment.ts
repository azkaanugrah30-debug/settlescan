import { parseURL } from '@solana/pay'
import {
  Connection,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  TransactionInstruction,
  TransactionMessage,
  VersionedTransaction,
} from '@solana/web3.js'
import {
  createAssociatedTokenAccountIdempotentInstruction,
  createTransferCheckedInstruction,
  getAssociatedTokenAddress,
} from '@solana/spl-token'
import { USDC_DECIMALS } from './config'

export interface PaymentRequest {
  recipient: string
  /** Human amount as a decimal string, exactly as it goes into the URL. */
  amount: string
  splToken?: string
  references: string[]
  label?: string
  message?: string
  memo?: string
}

/**
 * Build a Solana Pay transfer-request URL by hand (the spec is a plain
 * `solana:` URL with query params). The same URL is shown as a QR code and
 * shared as a payment link, so both transports are identical by design.
 * Parsing and on-chain reference tracking use @solana/pay (parseURL here,
 * findReference on the server).
 */
export function buildPaymentUrl(req: PaymentRequest): string {
  const params = new URLSearchParams()
  params.set('amount', req.amount)
  if (req.splToken) params.set('spl-token', req.splToken)
  for (const ref of req.references) params.append('reference', ref)
  if (req.label) params.set('label', req.label)
  if (req.message) params.set('message', req.message)
  if (req.memo) params.set('memo', req.memo)
  return `solana:${req.recipient}?${params.toString()}`
}

export function parsePaymentUrl(url: string): PaymentRequest {
  // Tolerate pasted share text: the merchant share message may carry prose
  // around the link, so extract the bare solana: URL before parsing.
  const start = url.indexOf('solana:')
  const clean = (start >= 0 ? url.slice(start) : url).trim()
  const parsed = parseURL(clean)
  if (!('recipient' in parsed)) {
    throw new Error('Only Solana Pay transfer requests are supported')
  }
  return {
    // @solana/pay v1.2 returns kit Address strings (older versions returned
    // PublicKey/BigNumber); String() normalises both to plain text.
    recipient: String(parsed.recipient),
    amount: parsed.amount != null ? String(parsed.amount) : '0',
    splToken: parsed.splToken != null ? String(parsed.splToken) : undefined,
    references: (parsed.reference ?? []).map((r) => String(r)),
    label: parsed.label,
    message: parsed.message,
    memo: parsed.memo,
  }
}

function addReferences(ix: TransactionInstruction, references: string[]) {
  for (const ref of references) {
    ix.keys.push({ pubkey: new PublicKey(ref), isSigner: false, isWritable: false })
  }
  return ix
}

/**
 * Build the customer payment transaction for a parsed Solana Pay request.
 * Supports native SOL and USDC (SPL) payments. Every reference from the
 * request is attached to the transfer instruction so the payment can be
 * found on-chain with findReference.
 */
export async function buildPaymentTransaction({
  connection,
  payer,
  request,
}: {
  connection: Connection
  payer: PublicKey
  request: PaymentRequest
}): Promise<{
  transaction: VersionedTransaction
  latestBlockhash: { blockhash: string; lastValidBlockHeight: number }
  minContextSlot: number
}> {
  const recipient = new PublicKey(request.recipient)
  const amount = Number(request.amount)
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Invalid payment amount')

  const instructions: TransactionInstruction[] = []

  if (!request.splToken) {
    const ix = SystemProgram.transfer({
      fromPubkey: payer,
      toPubkey: recipient,
      lamports: Math.round(amount * LAMPORTS_PER_SOL),
    })
    instructions.push(addReferences(ix, request.references))
  } else {
    const mint = new PublicKey(request.splToken)
    const payerAta = await getAssociatedTokenAddress(mint, payer)
    const recipientAta = await getAssociatedTokenAddress(mint, recipient)
    instructions.push(
      createAssociatedTokenAccountIdempotentInstruction(payer, recipientAta, recipient, mint),
    )
    const baseUnits = BigInt(Math.round(amount * 10 ** USDC_DECIMALS))
    const ix = createTransferCheckedInstruction(
      payerAta,
      mint,
      recipientAta,
      payer,
      baseUnits,
      USDC_DECIMALS,
    )
    instructions.push(addReferences(ix, request.references))
  }

  const {
    context: { slot: minContextSlot },
    value: latestBlockhash,
  } = await connection.getLatestBlockhashAndContext()

  const message = new TransactionMessage({
    payerKey: payer,
    recentBlockhash: latestBlockhash.blockhash,
    instructions,
  }).compileToV0Message()

  return { transaction: new VersionedTransaction(message), latestBlockhash, minContextSlot }
}
