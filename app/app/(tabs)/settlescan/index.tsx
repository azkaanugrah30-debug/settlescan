import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import React from 'react'
import { ScrollView } from 'react-native'
import { AppButton } from '@/components/app-button'
import { AppPage } from '@/components/app-page'
import { AppText } from '@/components/app-text'
import { AppView } from '@/components/app-view'
import { fetchPrices } from '@/lib/settlescan/api'
import { COINGECKO_ATTRIBUTION } from '@/lib/settlescan/config'

export default function SettleScanHomeScreen() {
  const router = useRouter()
  const price = useQuery({
    queryKey: ['settlescan', 'price', 'solana'],
    queryFn: () => fetchPrices('solana', 'idr,usd'),
    refetchInterval: 60_000,
    retry: false,
  })
  const sol = price.data?.prices?.solana

  return (
    <AppPage>
      <ScrollView contentContainerStyle={{ gap: 16 }}>
        <AppView style={{ gap: 4 }}>
          <AppText type="title">SettleScan</AppText>
          <AppText style={{ opacity: 0.75 }}>
            Scan. Pay with crypto. Settled in USDC — lengkap dengan notifikasi dan struk begitu pembayaran
            terkonfirmasi on-chain.
          </AppText>
        </AppView>

        <AppView style={{ gap: 4 }}>
          <AppText type="subtitle">Harga SOL saat ini</AppText>
          {sol ? (
            <AppText>
              Rp{sol.idr.toLocaleString('id-ID')} · ${sol.usd.toLocaleString('en-US')}
            </AppText>
          ) : (
            <AppText style={{ opacity: 0.7 }}>
              {price.isError ? 'Server SettleScan belum terjangkau — harga tidak tampil.' : 'Memuat…'}
            </AppText>
          )}
          <AppText style={{ opacity: 0.55, fontSize: 12 }}>{COINGECKO_ATTRIBUTION}</AppText>
        </AppView>

        <AppView style={{ gap: 10 }}>
          <AppButton variant="filled" onPress={() => router.push('/(tabs)/settlescan/merchant')}>
            Mode Merchant — Buat Tagihan
          </AppButton>
          <AppButton variant="filled" onPress={() => router.push('/(tabs)/settlescan/pay')}>
            Bayar — Scan QR
          </AppButton>
          <AppButton onPress={() => router.push('/(tabs)/settlescan/receipts')}>
            Riwayat &amp; Struk
          </AppButton>
        </AppView>

        <AppText style={{ opacity: 0.6, fontSize: 13 }}>
          Merchant memasang harga dalam Rupiah, CoinGecko mengunci kursnya, customer membayar via QR Solana Pay
          atau link tagihan, dan kedua pihak menerima notifikasi saat transaksi finalized.
        </AppText>
      </ScrollView>
    </AppPage>
  )
}
