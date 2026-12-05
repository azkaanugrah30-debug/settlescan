import { useFocusEffect } from 'expo-router'
import React, { useCallback, useState } from 'react'
import { ScrollView, StyleSheet, useColorScheme } from 'react-native'
import { AppPage } from '@/components/app-page'
import { AppText } from '@/components/app-text'
import { AppView } from '@/components/app-view'
import { Brand } from '@/constants/colors'
import { formatReceiptLine, listReceipts, type Receipt } from '@/lib/settlescan/receipts'
import { ellipsify } from '@/utils/ellipsify'

export default function ReceiptsScreen() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const scheme = useColorScheme()
  const cardBg = scheme === 'dark' ? Brand.deep : Brand.lavender
  const cardBorder = scheme === 'dark' ? Brand.deepBorder : Brand.lavenderBorder

  useFocusEffect(
    useCallback(() => {
      let active = true
      listReceipts().then((items) => {
        if (active) setReceipts(items)
      })
      return () => {
        active = false
      }
    }, []),
  )

  const totalReceivedIdr = receipts
    .filter((r) => r.kind === 'received' && r.amountIdr)
    .reduce((sum, r) => sum + (r.amountIdr ?? 0), 0)

  return (
    <AppPage>
      <ScrollView contentContainerStyle={{ gap: 12 }}>
        <AppText type="subtitle">Struk digital</AppText>
        {totalReceivedIdr > 0 && (
          <AppView style={[styles.summaryCard, { backgroundColor: Brand.primary }]}>
            <AppText lightColor="#FFFFFF" darkColor="#FFFFFF" style={{ opacity: 0.85, fontSize: 13 }}>
              Total diterima
            </AppText>
            <AppText
              lightColor="#FFFFFF"
              darkColor="#FFFFFF"
              style={{ fontSize: 22, fontWeight: '700' }}
            >
              Rp{totalReceivedIdr.toLocaleString('id-ID')}
            </AppText>
          </AppView>
        )}
        {receipts.length === 0 && (
          <AppView style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <AppText style={{ fontSize: 28 }}>🧾</AppText>
            <AppText type="defaultSemiBold">Belum ada transaksi</AppText>
            <AppText style={{ opacity: 0.7 }}>
              Struk pembayaran yang masuk dan keluar akan muncul di sini, lengkap dengan kurs CoinGecko
              saat transaksi terjadi.
            </AppText>
          </AppView>
        )}
        {receipts.map((r) => (
          <AppView
            key={r.id}
            style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder, gap: 4 }]}
          >
            <AppText type="defaultSemiBold" style={{ fontSize: 17 }}>
              <AppText style={{ color: r.kind === 'received' ? Brand.primary : undefined }}>
                {r.kind === 'received' ? '↓ Masuk' : '↑ Keluar'}
              </AppText>
              {'  ·  '}
              {formatReceiptLine(r)}
            </AppText>
            <AppText style={{ opacity: 0.65, fontSize: 13 }}>
              {new Date(r.createdAt).toLocaleString('id-ID')}
              {r.rateIdrPerToken ? ` · kurs Rp${r.rateIdrPerToken.toLocaleString('id-ID')}` : ''}
            </AppText>
            <AppText style={{ opacity: 0.65, fontSize: 13 }}>
              {r.kind === 'received' ? 'Dari' : 'Ke'}: {ellipsify(r.counterparty, 8)}
              {r.signature ? ` · tx ${ellipsify(r.signature, 8)}` : ''}
            </AppText>
          </AppView>
        ))}
      </ScrollView>
    </AppPage>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  summaryCard: {
    borderRadius: 18,
    padding: 16,
    gap: 2,
  },
})
