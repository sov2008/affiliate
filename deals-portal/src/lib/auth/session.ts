import crypto from 'node:crypto';
import type { APIContext } from 'astro';
import { getUsersDb } from '../db/users';
import type { UserProfile } from '../../env';

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const ALLOWED_ORIGINS = ['https://promoradar.store', 'https://www.promoradar.store', 'http://localhost:4322', 'http://127.0.0.1:4322'];

// In-memory rate limiter: Map<key, { count, resetAt }>
const rateLimits = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimits.get(key);
  if (!entry || entry.resetAt <= now) {
    rateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

export function verifyCsrfOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  if (origin) {
    try {
      return ALLOWED_ORIGINS.includes(new URL(origin).origin);
    } catch {
      return false;
    }
  }
  if (referer) {
    try {
      return ALLOWED_ORIGINS.includes(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return false;
}

export function createSessionForUser(context: APIContext, userId: string): void {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const userAgent = context.request.headers.get('user-agent') || 'unknown';

  const db = getUsersDb();
  db.prepare('DELETE FROM otp_codes WHERE expires_at < ?').run(now);
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, user_agent, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(tokenHash, userId, userAgent, expiresAt, now);

  const isProd = process.env.NODE_ENV === 'production' || import.meta.env.PROD || context.url.protocol === 'https:';
  context.cookies.set('pr_session', rawToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60
  });
}

export function upsertUser(params: {
  email: string;
  googleId?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
}): UserProfile {
  const db = getUsersDb();
  const now = Date.now();
  const email = params.email.trim().toLowerCase();

  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserProfile | undefined;

  if (existing) {
    db.prepare(
      `UPDATE users
       SET google_id = COALESCE(?, google_id),
           display_name = COALESCE(?, display_name),
           avatar_url = COALESCE(?, avatar_url),
           last_login_at = ?
       WHERE id = ?`
    ).run(params.googleId || null, params.displayName || null, params.avatarUrl || null, now, existing.id);

    return db.prepare('SELECT * FROM users WHERE id = ?').get(existing.id) as UserProfile;
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO users (id, email, google_id, display_name, avatar_url, created_at, last_login_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, email, params.googleId || null, params.displayName || email.split('@')[0], params.avatarUrl || null, now, now);

  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserProfile;
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

