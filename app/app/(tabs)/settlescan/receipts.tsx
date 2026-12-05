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
        <AppText type="subtitle">Digital receipts</AppText>
        {totalReceivedIdr > 0 && (
          <AppView style={[styles.summaryCard, { backgroundColor: Brand.primary }]}>
            <AppText lightColor="#FFFFFF" darkColor="#FFFFFF" style={{ opacity: 0.85, fontSize: 13 }}>
              Total received
            </AppText>
            <AppText
              lightColor="#FFFFFF"
              darkColor="#FFFFFF"
              style={{ fontSize: 22, fontWeight: '700' }}
            >
              Rp{totalReceivedIdr.toLocaleString('en-US')}
            </AppText>
          </AppView>
        )}
        {receipts.length === 0 && (
          <AppView style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <AppText style={{ fontSize: 28 }}>🧾</AppText>
            <AppText type="defaultSemiBold">No transactions yet</AppText>
            <AppText style={{ opacity: 0.7 }}>
              Incoming and outgoing payment receipts will appear here, complete with the CoinGecko rate
              at the time of the transaction.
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
                {r.kind === 'received' ? '↓ Received' : '↑ Sent'}
              </AppText>
              {'  ·  '}
              {formatReceiptLine(r)}
            </AppText>
            <AppText style={{ opacity: 0.65, fontSize: 13 }}>
              {new Date(r.createdAt).toLocaleString('en-US')}
              {r.rateIdrPerToken ? ` · rate Rp${r.rateIdrPerToken.toLocaleString('en-US')}` : ''}
            </AppText>
            <AppText style={{ opacity: 0.65, fontSize: 13 }}>
              {r.kind === 'received' ? 'From' : 'To'}: {ellipsify(r.counterparty, 8)}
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
