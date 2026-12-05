// Vercel serverless entry point (used when the Vercel project's Root
// Directory is `server`). Re-exports the SettleScan Express app.
import { app } from '../src/index.js';

export default app;
