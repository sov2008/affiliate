import type { APIRoute } from 'astro';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getUsersDb } from '../../../../lib/db/users';
import { checkRateLimit, jsonResponse, verifyCsrfOrigin } from '../../../../lib/auth/session';
import { sendOtpEmail } from '../../../../lib/mailer';

export const prerender = false;

const BodySchema = z.object({
  email: z.string().email().max(254)
});

export const POST: APIRoute = async (context) => {
  if (!verifyCsrfOrigin(context.request)) {
    return jsonResponse({ error: 'Invalid origin' }, 403);
  }

  try {
    const body = BodySchema.parse(await context.request.json());
    const email = body.email.trim().toLowerCase();
    const ip = context.clientAddress || 'unknown';

    if (!checkRateLimit(`otp_req:${email}`, 3, 15 * 60 * 1000) || !checkRateLimit(`otp_ip:${ip}`, 10, 15 * 60 * 1000)) {
      return jsonResponse({ error: 'Too many code requests. Please wait 15 minutes.' }, 429);
    }

    const code = crypto.randomInt(100000, 999999).toString();
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const now = Date.now();
    const expiresAt = now + 10 * 60 * 1000; // 10 minutes

    const db = getUsersDb();
    db.prepare('DELETE FROM otp_codes WHERE email = ?').run(email);
    db.prepare('INSERT INTO otp_codes (email, code_hash, attempts, expires_at, created_at) VALUES (?, ?, 0, ?, ?)').run(
      email,
      codeHash,
      expiresAt,
      now
    );

    await sendOtpEmail(email, code);
    return jsonResponse({ ok: true, message: 'Verification code sent' });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Failed to send code' }, 400);
  }
};
