import type { APIRoute } from 'astro';
import { getBlogDb, getBlogSettings } from '../../../../lib/blogDb';
import { opsError, opsJson, requireOpsJsonAuth } from '../../../../lib/opsBlogHelpers';

export const prerender = false;

const ALLOWED_KEYS = new Set([
  'auto_publish_daily',
  'auto_publish_weekly',
  'auto_publish_monthly',
  'auto_publish_guides',
  'daily_post_limit',
  'dedup_threshold',
  'nim_writer_model',
  'nim_judge_model',
  'nim_embed_model',
  'indexnow_enabled',
]);

const BOOLEAN_KEYS = new Set([
  'auto_publish_daily',
  'auto_publish_weekly',
  'auto_publish_monthly',
  'auto_publish_guides',
  'indexnow_enabled',
]);

const NUMERIC_KEYS = new Set(['daily_post_limit', 'dedup_threshold']);

function buildFullSettings() {
  const s = getBlogSettings();
  return {
    auto_publish_daily: Boolean(s.auto_publish_daily),
    auto_publish_weekly: s.auto_publish_weekly !== undefined ? Boolean(s.auto_publish_weekly) : Boolean(s.auto_publish_daily),
    auto_publish_monthly: s.auto_publish_monthly !== undefined ? Boolean(s.auto_publish_monthly) : Boolean(s.auto_publish_daily),
    auto_publish_guides: Boolean(s.auto_publish_guides),
    daily_post_limit: Number(s.daily_post_limit ?? 3),
    dedup_threshold: Number(s.dedup_threshold ?? 0.75),
    nim_writer_model: String(s.nim_writer_model ?? 'qwen/qwen4-35b-a3b'),
    nim_judge_model: String(s.nim_judge_model ?? 'qwen/qwen4-35b-a3b'),
    nim_embed_model: String(s.nim_embed_model ?? ''),
    indexnow_enabled: s.indexnow_enabled !== undefined ? Boolean(s.indexnow_enabled) : true,
  };
}

export const GET: APIRoute = async ({ request }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  return opsJson({ settings: buildFullSettings() });
};

export const PATCH: APIRoute = async ({ request }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return opsError('Invalid JSON body', 400);
  }

  const db = getBlogDb();
  const nowIso = new Date().toISOString();
  const stmt = db.prepare(
    `INSERT INTO blog_settings (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  );

  const updates: string[] = [];
  const tx = db.transaction(() => {
    for (const [key, rawVal] of Object.entries(body)) {
      if (!ALLOWED_KEYS.has(key)) continue;
      let normalized: unknown = rawVal;
      if (BOOLEAN_KEYS.has(key)) {
        normalized = Boolean(rawVal);
      } else if (NUMERIC_KEYS.has(key)) {
        const n = Number(rawVal);
        if (!Number.isFinite(n)) continue;
        normalized = key === 'daily_post_limit' ? Math.max(0, Math.min(50, Math.round(n))) : Math.max(0.1, Math.min(0.99, n));
      } else {
        normalized = String(rawVal ?? '').trim();
      }
      stmt.run(key, JSON.stringify(normalized), nowIso);
      updates.push(key);
    }
  });
  tx();

  return opsJson({ updated: updates, settings: buildFullSettings() });
};

