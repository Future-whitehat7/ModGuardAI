import { createPrivateKey, sign, verify, createPublicKey } from 'node:crypto';

export const BADGE_NAME = 'ModGuard Scam Defense: Level 1';

export const PUBLIC_KEY_PEM = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEATngsXBhzcPpJCx8InZv52L8nmPA6dJRW1U/JAdJZhU0=
-----END PUBLIC KEY-----`;

export function b64urlEncode(bytes) {
  return Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function b64urlDecode(text) {
  const pad = text.length % 4 === 0 ? '' : '='.repeat(4 - (text.length % 4));
  return Buffer.from(text.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64');
}

export function credentialId(signature) {
  return b64urlEncode(signature).slice(0, 12);
}

export function signingKeyFromEnv(value) {
  if (!value || !value.trim()) return null;
  const pem = Buffer.from(value.trim(), 'base64').toString('utf8');
  if (!pem.includes('PRIVATE KEY')) return null;
  return createPrivateKey(pem);
}

export function signCredential(payload, privateKey) {
  const body = Buffer.from(JSON.stringify(payload));
  const signature = sign(null, body, privateKey);
  return {
    id: credentialId(signature),
    token: `${b64urlEncode(body)}.${b64urlEncode(signature)}`,
  };
}

export function readCredential(token, publicKeyPem = PUBLIC_KEY_PEM) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return { valid: false };
  try {
    const body = b64urlDecode(parts[0]);
    const signature = b64urlDecode(parts[1]);
    const ok = verify(null, body, createPublicKey(publicKeyPem), signature);
    if (!ok) return { valid: false };
    const payload = JSON.parse(body.toString('utf8'));
    return { valid: true, payload: { ...payload, id: credentialId(signature) } };
  } catch {
    return { valid: false };
  }
}
