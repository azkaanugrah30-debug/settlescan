import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import React from 'react'
import { Pressable, ScrollView, StyleSheet, useColorScheme } from 'react-native'
import { AppPage } from '@/components/app-page'
import { AppText } from '@/components/app-text'
import { AppView } from '@/components/app-view'
import { Brand } from '@/constants/colors'
import { fetchPrices } from '@/lib/settlescan/api'
import { COINGECKO_ATTRIBUTION } from '@/lib/settlescan/config'

export default function SettleScanHomeScreen() {
  const router = useRouter()
  const scheme = useColorScheme()
  const cardBg = scheme === 'dark' ? Brand.deep : Brand.lavender
  const cardBorder = scheme === 'dark' ? Brand.deepBorder : Brand.lavenderBorder
  const price = useQuery({
    queryKey: ['settlescan', 'price', 'solana'],
    queryFn: () => fetchPrices('solana', 'idr,usd'),
    refetchInterval: 60_000,
    retry: false,
  })
  const sol = price.data?.prices?.solana

  const actions = [
    {
      title: 'Merchant Mode',
      subtitle: 'Create a bill in Rupiah, get paid in USDC / SOL',
      route: '/(tabs)/settlescan/merchant' as const,
    },
    {
      title: 'Pay',
      subtitle: 'Scan a QR or open a merchant payment link',
      route: '/(tabs)/settlescan/pay' as const,
    },
    {
      title: 'Receipts',
      subtitle: 'All incoming and outgoing payments',
      route: '/(tabs)/settlescan/receipts' as const,
    },
  ]

  return (
    <AppPage>
      <ScrollView contentContainerStyle={{ gap: 16 }}>
        <AppView style={styles.hero}>
          <AppText type="title" lightColor="#FFFFFF" darkColor="#FFFFFF">
            SettleScan
          </AppText>
          <AppText
            lightColor="#FFFFFF"
            darkColor="#FFFFFF"
            style={{ fontSize: 17, fontWeight: '600', opacity: 0.95 }}
          >
            Scan. Pay with crypto. Settled in USDC.
          </AppText>
          <AppText lightColor="#FFFFFF" darkColor="#FFFFFF" style={{ opacity: 0.8, fontSize: 14 }}>
            Instant notifications and digital receipts once a payment is confirmed on-chain.
          </AppText>
        </AppView>

        <AppView style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <AppText type="defaultSemiBold" style={{ color: Brand.primary }}>
            Current SOL price
          </AppText>
          {sol ? (
            <AppText style={{ fontSize: 24, fontWeight: '700' }}>
              Rp{sol.idr.toLocaleString('en-US')}
              <AppText style={{ fontSize: 16, fontWeight: '400', opacity: 0.7 }}>
                {'  '}· ${sol.usd.toLocaleString('en-US')}
              </AppText>
            </AppText>
          ) : (
            <AppText style={{ opacity: 0.7 }}>
              {price.isError ? 'SettleScan server unreachable — price unavailable.' : 'Loading…'}
            </AppText>
          )}
          <AppText style={{ opacity: 0.55, fontSize: 12 }}>{COINGECKO_ATTRIBUTION}</AppText>
        </AppView>

        <AppView style={{ gap: 10, backgroundColor: 'transparent' }}>
          {actions.map((a) => (
            <Pressable
              key={a.route}
              onPress={() => router.push(a.route)}
              style={({ pressed }) => [
                styles.actionRow,
                { backgroundColor: cardBg, borderColor: cardBorder, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <AppView style={{ flex: 1, gap: 2, backgroundColor: 'transparent' }}>
                <AppText type="defaultSemiBold" style={{ fontSize: 17 }}>
                  {a.title}
                </AppText>
                <AppText style={{ opacity: 0.65, fontSize: 13 }}>{a.subtitle}</AppText>
              </AppView>
              <AppText style={{ fontSize: 22, color: Brand.primary }}>›</AppText>
            </Pressable>
          ))}
        </AppView>

        <AppText style={{ opacity: 0.6, fontSize: 13 }}>
          The merchant prices in Rupiah, CoinGecko locks the rate, the customer pays via a Solana Pay QR or
          payment link, and both sides get a notification the moment the transaction is finalized.
        </AppText>
      </ScrollView>
    </AppPage>
  )
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: Brand.primary,
    borderRadius: 24,
    padding: 22,
    gap: 6,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 6,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 10,
  },
})
