import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

let configured = false

/**
 * Local notifications are the payment-confirmation channel for the demo:
 * the app watches the payment reference on-chain and fires a notification
 * the moment it finalizes. No push server is needed for this to work on
 * the merchant and customer devices themselves.
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (!configured) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    })
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('payments', {
        name: 'Payment confirmations',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 120, 60, 120],
        sound: 'default',
      })
    }
    configured = true
  }
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true
  const asked = await Notifications.requestPermissionsAsync()
  return asked.granted
}

export async function notifyNow(title: string, body: string): Promise<void> {
  const granted = await ensureNotificationPermission()
  if (!granted) return
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: 'default' },
    trigger: null,
  })
}

export const notifyPaymentReceived = (line: string) =>
  notifyNow('💰 Pembayaran diterima', `${line} · finalized on Solana`)

export const notifyPaymentSent = (line: string) =>
  notifyNow('✅ Pembayaran berhasil', `${line} · struk tersimpan di Riwayat`)
