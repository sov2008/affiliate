import type { APIRoute } from 'astro';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getUsersDb } from '../../../../lib/db/users';
import { createSessionForUser, jsonResponse, upsertUser, verifyCsrfOrigin } from '../../../../lib/auth/session';

export const prerender = false;

const BodySchema = z.object({
  email: z.string().email().max(254),
  code: z.string().regex(/^\d{6}$/)
});

export const POST: APIRoute = async (context) => {
  if (!verifyCsrfOrigin(context.request)) {
    return jsonResponse({ error: 'Invalid origin' }, 403);
  }

  try {
    const body = BodySchema.parse(await context.request.json());
    const email = body.email.trim().toLowerCase();
    const codeHash = crypto.createHash('sha256').update(body.code).digest('hex');
    const now = Date.now();

    const db = getUsersDb();
    const otpRow = db.prepare('SELECT * FROM otp_codes WHERE email = ? ORDER BY id DESC LIMIT 1').get(email) as
      | { id: number; code_hash: string; attempts: number; expires_at: number }
      | undefined;

    if (!otpRow || otpRow.expires_at <= now) {
      return jsonResponse({ error: 'Code expired or not found' }, 400);
    }

    if (otpRow.attempts >= 5) {
      db.prepare('DELETE FROM otp_codes WHERE id = ?').run(otpRow.id);
      return jsonResponse({ error: 'Too many failed attempts. Request a new code.' }, 429);
    }

    if (otpRow.code_hash !== codeHash) {
      db.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?').run(otpRow.id);
      return jsonResponse({ error: 'Invalid verification code' }, 400);
    }

    db.prepare('DELETE FROM otp_codes WHERE email = ?').run(email);
    const user = upsertUser({ email });
    createSessionForUser(context, user.id);

    return jsonResponse({ ok: true, user });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Verification failed' }, 400);
  }
};
