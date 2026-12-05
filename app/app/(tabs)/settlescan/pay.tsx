import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import Clipboard from '@react-native-clipboard/clipboard'
import { CameraView, useCameraPermissions } from 'expo-camera'
import React, { useCallback, useState } from 'react'
import { ScrollView, View } from 'react-native'
import { AppButton } from '@/components/app-button'
import { AppPage } from '@/components/app-page'
import { AppText } from '@/components/app-text'
import { AppView } from '@/components/app-view'
import { fetchLiquidity, type Liquidity } from '@/lib/settlescan/api'
import { notifyPaymentSent } from '@/lib/settlescan/notifications'
import { buildPaymentTransaction, parsePaymentUrl, type PaymentRequest } from '@/lib/settlescan/payment'
import { formatReceiptLine, saveReceipt } from '@/lib/settlescan/receipts'
import { ellipsify } from '@/utils/ellipsify'

type Phase = 'idle' | 'scanning' | 'review' | 'paying' | 'paid' | 'error'

export default function PayScreen() {
  const { account, connection, signAndSendTransactions } = useMobileWallet()
  const [permission, requestPermission] = useCameraPermissions()
  const [phase, setPhase] = useState<Phase>('idle')
  const [request, setRequest] = useState<PaymentRequest | null>(null)
  const [liquidity, setLiquidity] = useState<Liquidity | null>(null)
  const [signature, setSignature] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const acceptUrl = useCallback(async (url: string) => {
    setError(null)
    try {
      const parsed = parsePaymentUrl(url.trim())
      setRequest(parsed)
      setPhase('review')
      if (parsed.splToken) {
        fetchLiquidity(parsed.splToken)
          .then(setLiquidity)
          .catch(() => setLiquidity(null))
      } else {
        setLiquidity(null)
      }
    } catch (e) {
      setPhase('error')
      setError(`Kode QR ini bukan permintaan Solana Pay yang valid. ${e instanceof Error ? e.message : ''}`)
    }
  }, [])

  const startScan = useCallback(async () => {
    if (!permission?.granted) {
      const asked = await requestPermission()
      if (!asked.granted) return
    }
    setPhase('scanning')
  }, [permission, requestPermission])

  const pasteFromClipboard = useCallback(async () => {
    const text = await Clipboard.getString()
    if (text) await acceptUrl(text)
    else {
      setPhase('error')
      setError('Clipboard kosong — salin dulu URL Solana Pay dari merchant.')
    }
  }, [acceptUrl])

  const pay = useCallback(async () => {
    if (!account || !request) return
    setPhase('paying')
    setError(null)
    try {
      const { transaction, latestBlockhash, minContextSlot } = await buildPaymentTransaction({
        connection,
        payer: account.address,
        request,
      })
      const sig = await signAndSendTransactions(transaction, minContextSlot)
      await connection.confirmTransaction({ signature: sig, ...latestBlockhash }, 'finalized')
      setSignature(sig)
      setPhase('paid')
      const receipt = {
        id: sig,
        kind: 'sent' as const,
        token: request.splToken ? ('USDC' as const) : ('SOL' as const),
        tokenAmount: request.amount,
        counterparty: request.recipient,
        reference: request.references[0] ?? '',
        signature: sig,
        createdAt: new Date().toISOString(),
      }
      await saveReceipt(receipt)
      await notifyPaymentSent(formatReceiptLine(receipt))
    } catch (e) {
      setPhase('error')
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [account, connection, request, signAndSendTransactions])

  if (!account) {
    return (
      <AppPage>
        <AppText>Hubungkan wallet dulu dari tab Account untuk membayar.</AppText>
      </AppPage>
    )
  }

  if (phase === 'scanning') {
    return (
      <View style={{ flex: 1 }}>
        <CameraView
          style={{ flex: 1 }}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => {
            void acceptUrl(data)
          }}
        />
        <AppButton onPress={() => setPhase('idle')}>Batalkan scan</AppButton>
      </View>
    )
  }

  return (
    <AppPage>
      <ScrollView contentContainerStyle={{ gap: 14 }}>
        <AppText type="subtitle">Dapatkan tagihan</AppText>
        <AppView style={{ gap: 10 }}>
          <AppButton variant="filled" onPress={startScan}>
            Scan QR merchant
          </AppButton>
          <AppButton onPress={pasteFromClipboard}>Tempel URL dari clipboard</AppButton>
        </AppView>

        {error && <AppText style={{ color: '#c0392b' }}>{error}</AppText>}

        {request && (phase === 'review' || phase === 'paying' || phase === 'paid') && (
          <AppView style={{ gap: 8 }}>
            <AppText type="subtitle">Detail pembayaran</AppText>
            <AppText>
              Jumlah: {request.amount} {request.splToken ? 'USDC' : 'SOL'}
            </AppText>
            <AppText>Tujuan: {ellipsify(request.recipient, 8)}</AppText>
            {request.message && <AppText>Keterangan: {request.message}</AppText>}
            {liquidity && (
              <AppText style={{ opacity: 0.8 }}>
                {liquidity.warning === true
                  ? `⚠️ Likuiditas token ini tipis (pool terbesar $${Math.round(liquidity.topPoolLiquidityUsd ?? 0).toLocaleString('en-US')}) — pertimbangkan baik-baik.`
                  : liquidity.warning === false
                    ? `Likuiditas sehat (pool terbesar $${Math.round(liquidity.topPoolLiquidityUsd ?? 0).toLocaleString('en-US')}).`
                    : 'Cek likuiditas tidak tersedia untuk token ini.'}
              </AppText>
            )}
            {phase !== 'paid' && (
              <AppButton variant="filled" onPress={pay} disabled={phase === 'paying'}>
                {phase === 'paying' ? 'Memproses…' : 'Bayar sekarang'}
              </AppButton>
            )}
          </AppView>
        )}

        {phase === 'paid' && (
          <AppView style={{ gap: 6 }}>
            <AppText type="subtitle">🎉 Pembayaran berhasil</AppText>
            <AppText style={{ opacity: 0.7 }}>Signature: {signature ? ellipsify(signature, 10) : '-'}</AppText>
            <AppText>Notifikasi terkirim dan struk tersimpan di Riwayat.</AppText>
          </AppView>
        )}
      </ScrollView>
    </AppPage>
  )
}
