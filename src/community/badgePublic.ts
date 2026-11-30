export const PUBLIC_KEY_PEM = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEATngsXBhzcPpJCx8InZv52L8nmPA6dJRW1U/JAdJZhU0=
-----END PUBLIC KEY-----`;

export const BADGE_NAME = 'ModGuard Community: Member';
export const BADGE_TIERS = ['Member', 'Contributor', 'Guardian', 'Builder'] as const;

export function b64urlToBytes(text: string) {
  const pad = text.length % 4 === 0 ? '' : '='.repeat(4 - (text.length % 4));
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/') + pad);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export function credentialIdFromSig(sig: string) {
  return sig.slice(0, 12);
}

export async function verifyBadgeToken(token: string) {
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false as const };
  const body = b64urlToBytes(parts[0]);
  const signature = b64urlToBytes(parts[1]);
  const pem = PUBLIC_KEY_PEM.replace(/-----[^-]+-----/g, '').replace(/\s/g, '');
  const spki = Uint8Array.from(atob(pem), (char) => char.charCodeAt(0));
  const key = await crypto.subtle.importKey('spki', spki, { name: 'Ed25519' }, false, ['verify']);
  const ok = await crypto.subtle.verify({ name: 'Ed25519' }, key, signature, body);
  if (!ok) return { valid: false as const };
  const payload = JSON.parse(new TextDecoder().decode(body)) as {
    name?: unknown;
    badge?: unknown;
    score?: unknown;
    total?: unknown;
    issued?: unknown;
    tier?: unknown;
    contribution?: unknown;
    review?: unknown;
  };
  const issued = typeof payload.issued === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(payload.issued);
  const scored = Number.isInteger(payload.score) && Number.isInteger(payload.total);
  const tiered = typeof payload.tier === 'string'
    && (BADGE_TIERS as readonly string[]).includes(payload.tier)
    && typeof payload.contribution === 'string'
    && payload.contribution.trim().length > 0;
  if (typeof payload.name !== 'string' || payload.name.trim().length === 0 || payload.name.length > 60
    || typeof payload.badge !== 'string' || payload.badge.length === 0
    || !issued || (!scored && !tiered)) {
    return { valid: false as const };
  }
  return {
    valid: true as const,
    payload: {
      name: payload.name,
      badge: payload.badge,
      score: scored ? payload.score as number : undefined,
      total: scored ? payload.total as number : undefined,
      issued: payload.issued as string,
      tier: typeof payload.tier === 'string' ? payload.tier : undefined,
      contribution: typeof payload.contribution === 'string' ? payload.contribution : undefined,
      review: typeof payload.review === 'string' ? payload.review : undefined,
      id: credentialIdFromSig(parts[1]),
    },
  };
}

export function linkedInUrl(input: { name: string; issued: string; id: string; verifyUrl: string }) {
  const [year, month] = input.issued.split('-');
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: input.name,
    organizationName: 'ModGuard AI',
    issueYear: year || '',
    issueMonth: String(Number(month || '1')),
    certUrl: input.verifyUrl,
    certId: input.id,
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}
