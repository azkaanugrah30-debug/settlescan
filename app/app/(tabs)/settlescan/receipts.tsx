import { useFocusEffect } from 'expo-router'
import React, { useCallback, useState } from 'react'
import { ScrollView } from 'react-native'
import { AppPage } from '@/components/app-page'
import { AppText } from '@/components/app-text'
import { AppView } from '@/components/app-view'
import { formatReceiptLine, listReceipts, type Receipt } from '@/lib/settlescan/receipts'
import { ellipsify } from '@/utils/ellipsify'

export default function ReceiptsScreen() {
  const [receipts, setReceipts] = useState<Receipt[]>([])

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
          <AppText>Total diterima: Rp{totalReceivedIdr.toLocaleString('id-ID')}</AppText>
        )}
        {receipts.length === 0 && (
          <AppText style={{ opacity: 0.7 }}>
            Belum ada transaksi. Struk pembayaran yang masuk dan keluar akan muncul di sini, lengkap
            dengan kurs CoinGecko saat transaksi terjadi.
          </AppText>
        )}
        {receipts.map((r) => (
          <AppView key={r.id} style={{ gap: 2 }}>
            <AppText type="defaultSemiBold">
              {r.kind === 'received' ? '💰 Masuk' : '✅ Keluar'} · {formatReceiptLine(r)}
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
