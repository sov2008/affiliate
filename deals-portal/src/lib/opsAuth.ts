import crypto from 'node:crypto';

const MIN_TOKEN_LENGTH = 24;

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function safeEqual(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

export function getOpsSecurityHeaders(kind: 'html' | 'json'): Record<string, string> {
  return {
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Cache-Control': kind === 'html' ? 'private, no-store' : 'private, no-cache, must-revalidate',
    'Referrer-Policy': 'no-referrer'
  };
}

export function checkOpsAuth(request: Request, kind: 'html' | 'json'): Response | null {
  const token = process.env.OPS_ACCESS_TOKEN || '';
  const expectedUser = process.env.OPS_BASIC_USER || 'admin';
  const baseHeaders = getOpsSecurityHeaders(kind);

  if (!token || token.length < MIN_TOKEN_LENGTH) {
    return new Response('Ops auth not configured', {
      status: 503,
      headers: {
        ...baseHeaders,
        'Content-Type': 'text/plain; charset=utf-8'
      }
    });
  }

  const authHeader = request.headers.get('authorization') || '';

  if (authHeader.startsWith('Bearer ')) {
    const provided = authHeader.slice(7).trim();
    if (provided && safeEqual(provided, token)) {
      return null;
    }
  } else if (authHeader.startsWith('Basic ')) {
    try {
      const decoded = Buffer.from(authHeader.slice(6).trim(), 'base64').toString('utf8');
      const sepIdx = decoded.indexOf(':');
      if (sepIdx !== -1) {
        const user = decoded.slice(0, sepIdx);
        const pass = decoded.slice(sepIdx + 1);
        if (safeEqual(user, expectedUser) && safeEqual(pass, token)) {
          return null;
        }
      }
    } catch {
      // Invalid base64 -> fall through to 401
    }
  }

  return new Response('Unauthorized', {
    status: 401,
    headers: {
      ...baseHeaders,
      'WWW-Authenticate': 'Basic realm="PromoRadar Ops", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8'
    }
  });
}

