import type { APIRoute } from 'astro';
import { OAuth2Client } from 'google-auth-library';
import { z } from 'zod';
import { createSessionForUser, jsonResponse, upsertUser, verifyCsrfOrigin } from '../../../lib/auth/session';

export const prerender = false;

const BodySchema = z.object({
  idToken: z.string().min(20)
});

export const POST: APIRoute = async (context) => {
  if (!verifyCsrfOrigin(context.request)) {
    return jsonResponse({ error: 'Invalid origin' }, 403);
  }

  try {
    const body = BodySchema.parse(await context.request.json());
    const clientId = process.env.GOOGLE_CLIENT_ID || import.meta.env.PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      return jsonResponse({ error: 'Google OAuth not configured' }, 500);
    }

    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({
      idToken: body.idToken,
      audience: clientId
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.email) {
      return jsonResponse({ error: 'Invalid Google token' }, 401);
    }

    const user = upsertUser({
      email: payload.email,
      googleId: payload.sub,
      displayName: payload.name || null,
      avatarUrl: payload.picture || null
    });

    createSessionForUser(context, user.id);
    return jsonResponse({ ok: true, user });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Authentication failed' }, 400);
  }
};
