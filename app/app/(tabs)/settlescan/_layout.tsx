import { WalletUiDropdown } from '@/components/solana/wallet-ui-dropdown'
import { Stack } from 'expo-router'
import React from 'react'

export default function SettleScanLayout() {
  return (
    <Stack screenOptions={{ headerTitle: 'SettleScan', headerRight: () => <WalletUiDropdown /> }}>
      <Stack.Screen name="index" options={{ headerTitle: 'SettleScan' }} />
      <Stack.Screen name="merchant" options={{ headerTitle: 'Merchant — Terima Bayaran' }} />
      <Stack.Screen name="pay" options={{ headerTitle: 'Bayar' }} />
      <Stack.Screen name="receipts" options={{ headerTitle: 'Riwayat & Struk' }} />
    </Stack>
  )
}
