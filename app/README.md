# SettleScan — mobile app

The SettleScan Android app (Expo / React Native, scaffolded from the official Solana Mobile template). Merchants create Solana Pay bills priced in Rupiah with a CoinGecko rate locked for 60 seconds; customers scan the QR, check the token's liquidity, and pay through Mobile Wallet Adapter. Both sides get a notification and a digital receipt the moment the payment is finalized on-chain.

Setup, architecture, and the full project README live in the [repository root](../README.md).

Quick start from this folder:

```bash
npm install
cp .env.example .env   # point EXPO_PUBLIC_SETTLESCAN_SERVER_URL at the backend
npx expo start
```

Release APKs are built with EAS (`eas build -p android --profile preview`) and published in the repo's GitHub Releases.
