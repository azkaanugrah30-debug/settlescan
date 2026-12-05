import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import Clipboard from '@react-native-clipboard/clipboard'
import { CameraView, useCameraPermissions } from 'expo-camera'
import React, { useCallback, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, TextInput, useColorScheme, View } from 'react-native'
import { AppButton } from '@/components/app-button'
import { AppPage } from '@/components/app-page'
import { AppText } from '@/components/app-text'
import { AppView } from '@/components/app-view'
import { Brand } from '@/constants/colors'
import { fetchLiquidity, type Liquidity } from '@/lib/settlescan/api'
import { notifyPaymentSent } from '@/lib/settlescan/notifications'
import { buildPaymentTransaction, parsePaymentUrl, type PaymentRequest } from '@/lib/settlescan/payment'
import { formatReceiptLine, saveReceipt } from '@/lib/settlescan/receipts'
import { ellipsify } from '@/utils/ellipsify'

type Phase = 'idle' | 'scanning' | 'review' | 'paying' | 'paid' | 'error'

export default function PayScreen() {
  const { account, connection, signAndSendTransactions } = useMobileWallet()
  const [permission, requestPermission] = useCameraPermissions()
  const scheme = useColorScheme()
  const cardBg = scheme === 'dark' ? Brand.deep : Brand.lavender
  const cardBorder = scheme === 'dark' ? Brand.deepBorder : Brand.lavenderBorder
  const inputColor = scheme === 'dark' ? '#ECEDEE' : '#11181C'
  const [phase, setPhase] = useState<Phase>('idle')
  const [request, setRequest] = useState<PaymentRequest | null>(null)
  const [liquidity, setLiquidity] = useState<Liquidity | null>(null)
  const [signature, setSignature] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [manualUrl, setManualUrl] = useState('')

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
      setError(`This QR code is not a valid Solana Pay request. ${e instanceof Error ? e.message : ''}`)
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
      setError('Clipboard is empty — copy the Solana Pay URL from the merchant first.')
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
        <AppText>Connect your wallet from the Account tab first to pay.</AppText>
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
        <AppButton onPress={() => setPhase('idle')}>Cancel scan</AppButton>
      </View>
    )
  }

  const intakeRow = (title: string, subtitle: string, onPress: () => void) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.intakeRow,
        { backgroundColor: cardBg, borderColor: cardBorder, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <AppView style={{ flex: 1, gap: 2, backgroundColor: 'transparent' }}>
        <AppText type="defaultSemiBold" style={{ fontSize: 17 }}>
          {title}
        </AppText>
        <AppText style={{ opacity: 0.65, fontSize: 13 }}>{subtitle}</AppText>
      </AppView>
      <AppText style={{ fontSize: 22, color: Brand.primary }}>›</AppText>
    </Pressable>
  )

  return (
    <AppPage>
      <ScrollView contentContainerStyle={{ gap: 16 }}>
        <AppText type="subtitle">Get a bill</AppText>
        <AppView style={{ gap: 10, backgroundColor: 'transparent' }}>
          {intakeRow("Scan the merchant's QR", 'Point the camera at the bill QR code', () => void startScan())}
          {intakeRow('Paste from clipboard', 'Use the payment link shared by the merchant', () =>
            void pasteFromClipboard(),
          )}
          <AppView style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <AppText type="defaultSemiBold" style={{ fontSize: 17 }}>
              Enter the bill URL
            </AppText>
            <TextInput
              value={manualUrl}
              onChangeText={setManualUrl}
              placeholder="solana:…"
              placeholderTextColor={scheme === 'dark' ? '#B9A8D9' : '#9A8FB5'}
              autoCapitalize="none"
              autoCorrect={false}
              style={[styles.urlInput, { borderColor: cardBorder, color: inputColor }]}
            />
            <AppButton
              variant="filled"
              onPress={() => void acceptUrl(manualUrl)}
              style={{ alignSelf: 'stretch' }}
            >
              Use this URL
            </AppButton>
          </AppView>
        </AppView>

        {error && <AppText style={{ color: '#E5484D' }}>{error}</AppText>}

        {request && (phase === 'review' || phase === 'paying' || phase === 'paid') && (
          <AppView style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <AppText type="defaultSemiBold" style={{ color: Brand.primary }}>
              Payment details
            </AppText>
            <AppText style={{ fontSize: 24, fontWeight: '700' }}>
              {request.amount} {request.splToken ? 'USDC' : 'SOL'}
            </AppText>
            <AppText>To: {ellipsify(request.recipient, 8)}</AppText>
            {request.message && <AppText>Note: {request.message}</AppText>}
            {liquidity && (
              <AppText style={{ opacity: 0.8 }}>
                {liquidity.warning === true
                  ? `⚠️ Thin liquidity for this token (largest pool $${Math.round(liquidity.topPoolLiquidityUsd ?? 0).toLocaleString('en-US')}) — proceed with care.`
                  : liquidity.warning === false
                    ? `Healthy liquidity (largest pool $${Math.round(liquidity.topPoolLiquidityUsd ?? 0).toLocaleString('en-US')}).`
                    : 'Liquidity check unavailable for this token.'}
              </AppText>
            )}
            {phase !== 'paid' && (
              <AppButton
                variant="filled"
                onPress={pay}
                disabled={phase === 'paying'}
                style={{ alignSelf: 'stretch', marginTop: 4 }}
              >
                {phase === 'paying' ? 'Processing…' : 'Pay now'}
              </AppButton>
            )}
          </AppView>
        )}

        {phase === 'paid' && (
          <AppView style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <AppText type="subtitle">🎉 Payment successful</AppText>
            <AppText style={{ opacity: 0.7 }}>Signature: {signature ? ellipsify(signature, 10) : '-'}</AppText>
            <AppText>Notification sent and the receipt is saved under Receipts.</AppText>
          </AppView>
        )}
      </ScrollView>
    </AppPage>
  )
}

const styles = StyleSheet.create({
  intakeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 10,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 10,
  },
  urlInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
})
