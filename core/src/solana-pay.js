// Clean-room TapLunas core — written from the Solana Pay URL spec and the
// TapLunas proxy server's API (server/src/index.js). No code copied from the
// official Solana Mobile template in app/; this folder never reads it.
// Dependency-free so it can be unit-tested with plain node.

// --- base58 (Bitcoin alphabet, as used by Solana public keys) ---------------
const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

export function base58Encode(bytes) {
  const input = bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes);
  let zeroes = 0;
  while (zeroes < input.length && input[zeroes] === 0) zeroes++;
  // BigInt conversion keeps this short and obviously correct.
  let n = 0n;
  for (const b of input) n = (n << 8n) + BigInt(b);
  let out = '';
  while (n > 0n) {
    out = BASE58_ALPHABET[Number(n % 58n)] + out;
    n /= 58n;
  }
  return '1'.repeat(zeroes) + out;
}

export function isBase58(value) {
  return typeof value === 'string' && value.length >= 32 && value.length <= 44 &&
    [...value].every((c) => BASE58_ALPHABET.includes(c));
}

/** A fresh Solana Pay `reference`: 32 random bytes, base58-encoded. */
export function newReference(randomBytes) {
  const bytes = randomBytes ?? crypto.getRandomValues(new Uint8Array(32));
  if (bytes.length !== 32) throw new Error('reference must be 32 bytes');
  return base58Encode(bytes);
}

// --- Solana Pay transfer request URL ---------------------------------------
// Format: solana:<recipient>?amount=<token>&reference=<pubkey>&label=..&message=..&memo=..
// The SAME url is broadcast over NFC (HCE) and rendered as QR — one request,
// two transports, so the customer flow is identical either way.

export function formatAmount(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) throw new Error('amount must be a positive number');
  // Up to 9 decimals (SOL precision), trailing zeroes trimmed.
  return n.toFixed(9).replace(/\.?0+$/, '');
}

export function buildPaymentUrl({ recipient, amount, reference, label, message, memo, splToken }) {
  if (!isBase58(recipient)) throw new Error('recipient must be a Solana public key (base58)');
  if (!isBase58(reference)) throw new Error('reference must be a Solana public key (base58)');
  const params = new URLSearchParams();
  params.set('amount', formatAmount(amount));
  params.set('reference', reference);
  if (label) params.set('label', label);
  if (message) params.set('message', message);
  if (memo) params.set('memo', memo);
  if (splToken) {
    if (!isBase58(splToken)) throw new Error('splToken must be a Solana mint address (base58)');
    params.set('spl-token', splToken);
  }
  return `solana:${recipient}?${params.toString()}`;
}

export function parsePaymentUrl(url) {
  const text = String(url || '');
  if (!text.startsWith('solana:')) throw new Error('not a Solana Pay URL');
  const [recipientPart, query = ''] = text.slice('solana:'.length).split('?');
  if (!isBase58(recipientPart)) throw new Error('Solana Pay URL has an invalid recipient');
  const params = new URLSearchParams(query);
  const amount = params.get('amount');
  const reference = params.get('reference');
  if (!amount || Number(amount) <= 0) throw new Error('Solana Pay URL has no valid amount');
  if (!reference || !isBase58(reference)) throw new Error('Solana Pay URL has no valid reference');
  return {
    recipient: recipientPart,
    amount: Number(amount),
    reference,
    label: params.get('label'),
    message: params.get('message'),
    memo: params.get('memo'),
    splToken: params.get('spl-token'),
  };
}
