import type { APIRoute } from 'astro';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { checkOpsAuth, getOpsSecurityHeaders } from '../../../lib/opsAuth';

export const prerender = false;

const LOCK_TTL_MS = 15 * 60 * 1000;

function resolveRepoRoot(): string {
  const candidates = [
    process.env.PROMORADAR_ROOT,
    process.cwd(),
    path.resolve(process.cwd(), '..'),
    path.resolve(process.cwd(), '../..'),
    '/var/www/affiliate'
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'scripts/audit_affiliate_links.cjs'))) {
      return dir;
    }
  }
  return path.resolve(process.cwd(), '..');
}

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...getOpsSecurityHeaders('json'),
      'Cache-Control': 'private, no-store',
      'Content-Type': 'application/json; charset=utf-8'
    }
  });
}

export const POST: APIRoute = async ({ request }) => {
  const authResp = checkOpsAuth(request, 'json');
  if (authResp) return authResp;

  const repoRoot = resolveRepoRoot();
  const dataDir = path.join(repoRoot, 'core/data');
  const lockFile = path.join(dataDir, 'affiliate_audit.lock');
  const scriptPath = path.join(repoRoot, 'scripts/audit_affiliate_links.cjs');

  if (!fs.existsSync(scriptPath)) {
    return jsonResponse({ error: 'Audit script not found on server' }, 500);
  }

  try {
    if (fs.existsSync(lockFile)) {
      const stat = fs.statSync(lockFile);
      if (Date.now() - stat.mtimeMs < LOCK_TTL_MS) {
        return jsonResponse(
          { error: 'Affiliate link audit is already running', status: 'running' },
          409
        );
      }
    }
  } catch {
    // Proceed if lockfile check raced with unlink
  }

  try {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(lockFile, JSON.stringify({ startedAt: new Date().toISOString(), pid: process.pid }), 'utf8');

    const child = spawn(process.execPath, [scriptPath], {
      cwd: repoRoot,
      detached: true,
      stdio: 'ignore',
      env: { ...process.env, PROMORADAR_ROOT: repoRoot }
    });
    child.unref();
  } catch (err) {
    try {
      if (fs.existsSync(lockFile)) fs.unlinkSync(lockFile);
    } catch {}
    const msg = err instanceof Error ? err.message : String(err);
    return jsonResponse({ error: `Failed to start audit: ${msg}` }, 500);
  }

  return jsonResponse({ status: 'running' }, 202);
};

