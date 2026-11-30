import { createHash, createHmac, createPrivateKey, createPublicKey, sign, timingSafeEqual, verify } from 'node:crypto';

export const BADGE_NAME = 'ModGuard Community: Member';
export const BADGE_TIERS = ['Member', 'Contributor', 'Guardian', 'Builder'];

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

function sessionMacKey(privateKey) {
  const der = privateKey.export({ type: 'pkcs8', format: 'der' });
  return createHash('sha256').update('modguard-badge-session-v1').update(der).digest();
}

export function signSession(payload, privateKey) {
  const body = Buffer.from(JSON.stringify(payload));
  const mac = createHmac('sha256', sessionMacKey(privateKey)).update(body).digest();
  return `${b64urlEncode(body)}.${b64urlEncode(mac)}`;
}

export function readSession(token, privateKey) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2 || !privateKey) return { valid: false };
  try {
    const body = b64urlDecode(parts[0]);
    const mac = b64urlDecode(parts[1]);
    const expected = createHmac('sha256', sessionMacKey(privateKey)).update(body).digest();
    if (mac.length !== expected.length || !timingSafeEqual(mac, expected)) return { valid: false };
    const payload = JSON.parse(body.toString('utf8'));
    if (!payload || !Array.isArray(payload.questionIds) || !Number.isFinite(payload.startedAt) || typeof payload.nonce !== 'string') {
      return { valid: false };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false };
  }
}

export function credentialPayload(payload) {
  if (!payload
    || typeof payload.name !== 'string'
    || payload.name.trim().length === 0
    || payload.name.length > 60
    || typeof payload.badge !== 'string'
    || payload.badge.length === 0
    || typeof payload.issued !== 'string'
    || !/^\d{4}-\d{2}-\d{2}$/.test(payload.issued)) {
    return false;
  }
  const scored = Number.isInteger(payload.score) && Number.isInteger(payload.total);
  const tiered = BADGE_TIERS.includes(payload.tier)
    && typeof payload.contribution === 'string'
    && payload.contribution.trim().length > 0
    && payload.contribution.length <= 160;
  return scored || tiered;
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
    if (!credentialPayload(payload)) return { valid: false };
    return { valid: true, payload: { ...payload, id: credentialId(signature) } };
  } catch {
    return { valid: false };
  }
}
