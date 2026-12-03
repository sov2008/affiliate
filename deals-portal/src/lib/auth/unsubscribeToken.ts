import crypto from 'node:crypto';

function getSigningSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim() || process.env.RESEND_API_KEY?.trim();
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET or RESEND_API_KEY must be configured in production.');
  }
  const signingSecret = secret || 'promoradar-fallback-dev-secret';
  return crypto.createHash('sha256').update(`unsub:${signingSecret}`).digest('hex');
}

export function createUnsubscribeToken(userId: string): string {
  const payload = Buffer.from(userId, 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyUnsubscribeToken(token: string | null | undefined): string | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const userId = Buffer.from(payload, 'base64url').toString('utf8');
    return userId || null;
  } catch {
    return null;
  }
}

