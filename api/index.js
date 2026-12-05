// Vercel serverless entry point: re-exports the SettleScan Express app
// (server/src/index.js) as the handler for every route (see vercel.json).
// The CoinGecko API key is configured as a Vercel environment variable —
// it is never committed and never ships in the APK.
import { app } from '../server/src/index.js';

export default app;
