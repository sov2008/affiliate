import type { APIRoute } from 'astro';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { getBlogDb } from '../../../../lib/blogDb';
import { opsError, opsJson, requireOpsJsonAuth, VALID_POST_TYPES } from '../../../../lib/opsBlogHelpers';

export const prerender = false;

const VALID_PUBLISH_MODES = new Set(['auto', 'draft', 'published']);

function resolveRepoRoot(): string {
  const candidates = [
    process.env.PROMORADAR_ROOT,
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '../..'),
    '/var/www/affiliate',
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'scripts/blog/pipeline.mjs'))) {
      return dir;
    }
  }
  return path.resolve(process.cwd(), '..');
}

export const POST: APIRoute = async ({ request }) => {
  const denied = requireOpsJsonAuth(request);
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return opsError('Invalid JSON body', 400);
  }

  const rawType = String(body.type || 'daily').toLowerCase().trim();
  if (!VALID_POST_TYPES.has(rawType)) {
    return opsError(`Invalid type "${rawType}"`, 400);
  }

  const topic = String(body.topic || '').trim();
  const category = String(body.category || '').trim();
  const stores = Array.isArray(body.stores)
    ? body.stores.map((s) => String(s || '').trim().toLowerCase()).filter(Boolean)
    : typeof body.stores === 'string'
      ? body.stores.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
      : [];
  const rawPublish = String(body.publishMode || 'auto').toLowerCase().trim();
  const publishMode = VALID_PUBLISH_MODES.has(rawPublish) ? rawPublish : 'auto';

  const db = getBlogDb();
  const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const activeRun = db
    .prepare(
      `SELECT id, created_at FROM blog_runs
       WHERE run_type = ? AND status = 'running' AND created_at > ?
       ORDER BY id DESC LIMIT 1`
    )
    .get(rawType, tenMinAgo) as { id: number; created_at: string } | undefined;

  if (activeRun) {
    return opsJson(
      {
        error: `A "${rawType}" run (#${activeRun.id}) is already running (started ${activeRun.created_at}).`,
        runId: activeRun.id,
        status: 'running',
      },
      409
    );
  }

  const nowIso = new Date().toISOString();
  const info = db
    .prepare("INSERT INTO blog_runs (run_type, status, created_at) VALUES (?, 'running', ?)")
    .run(rawType, nowIso);
  const runId = Number(info.lastInsertRowid);

  const repoRoot = resolveRepoRoot();
  const scriptPath = path.join(repoRoot, 'scripts/blog/pipeline.mjs');
  const args = [
    scriptPath,
    `--run-id=${runId}`,
    `--type=${rawType}`,
    `--publish=${publishMode}`,
  ];
  if (topic) args.push(`--topic=${topic}`);
  if (category) args.push(`--category=${category}`);
  if (stores.length > 0) args.push(`--stores=${stores.join(',')}`);

  try {
    const child = spawn(process.execPath, args, {
      cwd: repoRoot,
      detached: true,
      stdio: 'ignore',
      env: { ...process.env },
    });
    child.unref();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    db.prepare(
      "UPDATE blog_runs SET status = 'failed', reject_reason = ?, finished_at = ? WHERE id = ?"
    ).run(`Spawn failed: ${message}`, new Date().toISOString(), runId);
    return opsError(`Failed to spawn pipeline: ${message}`, 500);
  }

  return opsJson({ runId, status: 'running', type: rawType, publishMode }, 202);
};

