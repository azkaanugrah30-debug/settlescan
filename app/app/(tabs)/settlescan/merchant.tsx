import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import { Keypair } from '@solana/web3.js'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, Share, StyleSheet, TextInput, useColorScheme } from 'react-native'
import { AppButton } from '@/components/app-button'
import { AppPage } from '@/components/app-page'
import { AppQrCode } from '@/components/app-qr-code'
import { AppText } from '@/components/app-text'
import { AppView } from '@/components/app-view'
import { useCluster } from '@/components/cluster/cluster-provider'
import { Brand } from '@/constants/colors'
import { createQuote, fetchPaymentStatus, watchPayment, type Quote } from '@/lib/settlescan/api'
import { usdcMint, COINGECKO_ATTRIBUTION, type PayToken } from '@/lib/settlescan/config'
import { notifyPaymentReceived } from '@/lib/settlescan/notifications'
import { buildPaymentUrl } from '@/lib/settlescan/payment'
import { formatReceiptLine, saveReceipt } from '@/lib/settlescan/receipts'
import { ellipsify } from '@/utils/ellipsify'

type Phase = 'idle' | 'creating' | 'waiting' | 'paid' | 'error'

export default function MerchantScreen() {
  const { account } = useMobileWallet()
  const { selectedCluster } = useCluster()
  const scheme = useColorScheme()
  const cardBg = scheme === 'dark' ? Brand.deep : Brand.lavender
  const cardBorder = scheme === 'dark' ? Brand.deepBorder : Brand.lavenderBorder
  const inputColor = scheme === 'dark' ? '#ECEDEE' : '#11181C'
  const [amountIdr, setAmountIdr] = useState('150000')
  const [payToken, setPayToken] = useState<PayToken>('USDC')
  const [phase, setPhase] = useState<Phase>('idle')
  const [quote, setQuote] = useState<Quote | null>(null)
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  const referenceRef = useRef<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current)
    pollRef.current = null
  }, [])

  useEffect(() => () => stopPolling(), [stopPolling])

  useEffect(() => {
    if (!quote || phase !== 'waiting') return
    const tick = () => {
      const left = Math.max(0, Math.round((new Date(quote.expiresAt).getTime() - Date.now()) / 1000))
      setSecondsLeft(left)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [quote, phase])

  const createBill = useCallback(async () => {
    if (!account) return
    setError(null)
    setPhase('creating')
    try {
      const amount = Number(amountIdr.replace(/[^0-9]/g, ''))
      if (!Number.isFinite(amount) || amount <= 0) throw new Error('Invalid amount')
      const q = await createQuote(amount, payToken)
      const reference = Keypair.generate().publicKey
      referenceRef.current = reference.toBase58()
      const url = buildPaymentUrl({
        recipient: account.address.toBase58(),
        amount: String(q.tokenAmount),
        splToken: payToken === 'USDC' ? usdcMint(selectedCluster.network) : undefined,
        references: [reference.toBase58()],
        label: 'SettleScan',
        message: `SettleScan bill Rp${amount.toLocaleString('en-US')}`,
        memo: `settlescan:${q.quoteId.slice(0, 8)}`,
      })
      setQuote(q)
      setPaymentUrl(url)
      await watchPayment(reference.toBase58(), account.address.toBase58())
      setPhase('waiting')

      pollRef.current = setInterval(async () => {
        const ref = referenceRef.current
        if (!ref) return
        try {
          const status = await fetchPaymentStatus(ref)
          if (status.status === 'found') {
            stopPolling()
            setPhase('paid')
            const receipt = {
              id: status.signature,
              kind: 'received' as const,
              token: payToken,
              tokenAmount: String(q.tokenAmount),
              amountIdr: amount,
              rateIdrPerToken: q.rateIdrPerToken,
              counterparty: account.address.toBase58(),
              reference: ref,
              signature: status.signature,
              createdAt: new Date().toISOString(),
            }
            await saveReceipt(receipt)
            await notifyPaymentReceived(formatReceiptLine(receipt))
          }
        } catch {
          // Polling failures are transient; the next tick retries.
        }
      }, 3000)
    } catch (e) {
      setPhase('error')
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [account, amountIdr, payToken, selectedCluster.network, stopPolling])

  if (!account) {
    return (
      <AppPage>
        <AppText>Connect your wallet from the Account tab first — your wallet address is the payment destination.</AppText>
      </AppPage>
    )
  }

  const tokenPill = (token: PayToken, label: string) => {
    const selected = payToken === token
    return (
      <Pressable
        onPress={() => setPayToken(token)}
        style={({ pressed }) => [
          styles.pill,
          selected
            ? { backgroundColor: Brand.primary, borderColor: Brand.primary }
            : { backgroundColor: 'transparent', borderColor: cardBorder },
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {selected ? (
          <AppText type="defaultSemiBold" lightColor="#FFFFFF" darkColor="#FFFFFF">
            {label}
          </AppText>
        ) : (
          <AppText type="defaultSemiBold">{label}</AppText>
        )}
      </Pressable>
    )
  }

  return (
    <AppPage>
      <ScrollView contentContainerStyle={{ gap: 16 }}>
        <AppText type="subtitle">Create a bill</AppText>
        <AppText style={{ opacity: 0.7 }}>
          Recipient: {ellipsify(account.address.toBase58(), 8)} ({selectedCluster.name})
        </AppText>

        <AppView style={{ gap: 8, backgroundColor: 'transparent' }}>
          <AppText type="defaultSemiBold">Amount (Rupiah)</AppText>
          <TextInput
            value={amountIdr}
            onChangeText={setAmountIdr}
            keyboardType="number-pad"
            editable={phase === 'idle' || phase === 'error'}
            placeholderTextColor={scheme === 'dark' ? '#B9A8D9' : '#9A8FB5'}
            style={[
              styles.amountInput,
              { borderColor: Brand.primary, backgroundColor: cardBg, color: inputColor },
            ]}
          />
        </AppView>

        <AppView style={{ flexDirection: 'row', gap: 10, backgroundColor: 'transparent' }}>
          {tokenPill('USDC', 'Paid in USDC')}
          {tokenPill('SOL', 'Paid in SOL')}
        </AppView>

        {(phase === 'idle' || phase === 'error') && (
          <AppButton variant="filled" onPress={createBill} style={{ alignSelf: 'stretch' }}>
            Create Bill
          </AppButton>
        )}
        {phase === 'creating' && <AppText>Locking the CoinGecko rate…</AppText>}
        {error && <AppText style={{ color: '#E5484D' }}>{error}</AppText>}

        {quote && paymentUrl && (phase === 'waiting' || phase === 'paid') && (
          <AppView style={styles.qrCard}>
            <AppText
              type="subtitle"
              lightColor={Brand.abyss}
              darkColor={Brand.abyss}
              style={{ textAlign: 'center' }}
            >
              {quote.tokenAmount} {quote.payToken}
            </AppText>
            <AppText lightColor={Brand.abyss} darkColor={Brand.abyss} style={{ opacity: 0.7, textAlign: 'center' }}>
              Rate locked: Rp{quote.rateIdrPerToken.toLocaleString('en-US')} / {quote.payToken}
              {secondsLeft !== null && phase === 'waiting' ? ` · ${secondsLeft}s left` : ''}
            </AppText>
            <AppQrCode value={paymentUrl} />
            <AppText lightColor={Brand.abyss} darkColor={Brand.abyss} style={{ opacity: 0.7, textAlign: 'center' }}>
              The customer scans this QR with a Solana wallet, or opens the payment link.
            </AppText>
            <AppButton
              onPress={() => {
                void Share.share({
                  message: `SettleScan bill Rp${quote.amountIdr.toLocaleString('en-US')}: ${paymentUrl}`,
                })
              }}
            >
              Share payment link
            </AppButton>
            <AppText lightColor={Brand.abyss} darkColor={Brand.abyss} style={{ opacity: 0.55, fontSize: 12 }}>
              {COINGECKO_ATTRIBUTION}
            </AppText>
          </AppView>
        )}

        {phase === 'waiting' && (
          <AppText style={{ textAlign: 'center', opacity: 0.75 }}>
            Waiting for payment… status is checked on-chain every 3 seconds.
          </AppText>
        )}
        {phase === 'paid' && (
          <AppView style={[styles.paidCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <AppText type="subtitle">🎉 Paid!</AppText>
            <AppText>Payment finalized. Notification sent and the receipt is saved under Receipts.</AppText>
            <AppButton
              onPress={() => {
                setPhase('idle')
                setQuote(null)
                setPaymentUrl(null)
              }}
            >
              New bill
            </AppButton>
          </AppView>
        )}
      </ScrollView>
    </AppPage>
  )
}

const styles = StyleSheet.create({
  amountInput: {
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 28,
    fontWeight: '700',
  },
  pill: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 999,
    paddingVertical: 12,
  },
  qrCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    gap: 12,
    alignItems: 'center',
  },
  paidCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 10,
  },
})
