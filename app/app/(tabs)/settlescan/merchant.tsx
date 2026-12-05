import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import { Keypair } from '@solana/web3.js'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ScrollView, Share, TextInput } from 'react-native'
import { AppButton } from '@/components/app-button'
import { AppPage } from '@/components/app-page'
import { AppQrCode } from '@/components/app-qr-code'
import { AppText } from '@/components/app-text'
import { AppView } from '@/components/app-view'
import { useCluster } from '@/components/cluster/cluster-provider'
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
      if (!Number.isFinite(amount) || amount <= 0) throw new Error('Nominal tidak valid')
      const q = await createQuote(amount, payToken)
      const reference = Keypair.generate().publicKey
      referenceRef.current = reference.toBase58()
      const url = buildPaymentUrl({
        recipient: account.address.toBase58(),
        amount: String(q.tokenAmount),
        splToken: payToken === 'USDC' ? usdcMint(selectedCluster.network) : undefined,
        references: [reference.toBase58()],
        label: 'SettleScan',
        message: `Pembayaran Rp${amount.toLocaleString('id-ID')}`,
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
        <AppText>Hubungkan wallet dulu dari tab Account — alamat wallet Anda adalah tujuan pembayaran.</AppText>
      </AppPage>
    )
  }

  return (
    <AppPage>
      <ScrollView contentContainerStyle={{ gap: 14 }}>
        <AppText type="subtitle">Buat tagihan</AppText>
        <AppText style={{ opacity: 0.7 }}>
          Penerima: {ellipsify(account.address.toBase58(), 8)} ({selectedCluster.name})
        </AppText>

        <AppView style={{ gap: 6 }}>
          <AppText>Nominal (Rupiah)</AppText>
          <TextInput
            value={amountIdr}
            onChangeText={setAmountIdr}
            keyboardType="number-pad"
            editable={phase === 'idle' || phase === 'error'}
            style={{ borderWidth: 1, borderColor: '#8884', borderRadius: 12, padding: 12, fontSize: 18 }}
          />
        </AppView>

        <AppView style={{ flexDirection: 'row', gap: 8 }}>
          <AppButton variant={payToken === 'USDC' ? 'filled' : 'tinted'} onPress={() => setPayToken('USDC')}>
            Dibayar USDC
          </AppButton>
          <AppButton variant={payToken === 'SOL' ? 'filled' : 'tinted'} onPress={() => setPayToken('SOL')}>
            Dibayar SOL
          </AppButton>
        </AppView>

        {(phase === 'idle' || phase === 'error') && (
          <AppButton variant="filled" onPress={createBill}>
            Buat Tagihan
          </AppButton>
        )}
        {phase === 'creating' && <AppText>Mengunci kurs di CoinGecko…</AppText>}
        {error && <AppText style={{ color: '#c0392b' }}>{error}</AppText>}

        {quote && paymentUrl && (phase === 'waiting' || phase === 'paid') && (
          <AppView style={{ gap: 10, alignItems: 'center' }}>
            <AppText type="subtitle">
              {quote.tokenAmount} {quote.payToken}
            </AppText>
            <AppText style={{ opacity: 0.7 }}>
              Kurs terkunci: Rp{quote.rateIdrPerToken.toLocaleString('id-ID')} / {quote.payToken}
              {secondsLeft !== null && phase === 'waiting' ? ` · sisa ${secondsLeft} dtk` : ''}
            </AppText>
            <AppQrCode value={paymentUrl} />
            <AppText style={{ opacity: 0.7, textAlign: 'center' }}>
              Customer scan QR ini dengan wallet Solana, atau terima link tagihannya.
            </AppText>
            <AppButton
              onPress={() => {
                void Share.share({
                  message: `Tagihan SettleScan Rp${quote.amountIdr.toLocaleString('id-ID')}: ${paymentUrl}`,
                })
              }}
            >
              Kirim link tagihan
            </AppButton>
            <AppText style={{ opacity: 0.55, fontSize: 12 }}>{COINGECKO_ATTRIBUTION}</AppText>
          </AppView>
        )}

        {phase === 'waiting' && <AppText>Menunggu pembayaran… status dicek on-chain tiap 3 detik.</AppText>}
        {phase === 'paid' && (
          <AppView style={{ gap: 8 }}>
            <AppText type="subtitle">🎉 Lunas!</AppText>
            <AppText>Pembayaran finalized. Notifikasi terkirim dan struk tersimpan di Riwayat.</AppText>
            <AppButton
              onPress={() => {
                setPhase('idle')
                setQuote(null)
                setPaymentUrl(null)
              }}
            >
              Tagihan baru
            </AppButton>
          </AppView>
        )}
      </ScrollView>
    </AppPage>
  )
}
