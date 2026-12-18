import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { STORES_DATA, COUPONS_DATA } from '../../data/couponsData';

export const prerender = false;

async function getAwinStats() {
  const token = process.env.AWIN_API_TOKEN;
  const pubId = process.env.AWIN_PUBLISHER_ID || '3148787';
  if (!token) return { joined: 0, pending: 0, rejected: 0, status: 'no_token' };
  try {
    const results = await Promise.all(
      ['joined', 'pending', 'rejected'].map(async (rel) => {
        const res = await fetch(`https://api.awin.com/publishers/${pubId}/programmes?relationship=${rel}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return [rel, 0];
        const data = await res.json();
        return [rel, Array.isArray(data) ? data.length : 0];
      })
    );
    return { ...Object.fromEntries(results), status: 'ok' };
  } catch {
    return { joined: 0, pending: 0, rejected: 0, status: 'error' };
  }
}

async function getCjStats() {
  const key = process.env.CJ_API_KEY || process.env.CJ_API_TOKEN;
  const cid = process.env.CJ_COMPANY_ID || process.env.CJ_CID || '8102806';
  if (!key) return { joined: 0, status: 'no_token' };
  try {
    const res = await fetch(
      `https://advertiser-lookup.api.cj.com/v2/advertiser-lookup?requestor-cid=${cid}&advertiser-ids=joined&records-per-page=100`,
      { headers: { Authorization: `Bearer ${key}` } }
    );
    if (!res.ok) return { joined: 0, status: `http_${res.status}` };
    const xml = await res.text();
    const totalMatch = xml.match(/total-matched="(\d+)"/);
    const joined = totalMatch ? Number(totalMatch[1]) : (xml.match(/<advertiser>/g) || []).length;
    return { joined, status: 'ok' };
  } catch {
    return { joined: 0, status: 'error' };
  }
}

function getAdmitadStats() {
  try {
    const logPath = path.resolve(process.cwd(), '../artifacts_admitad/admitad_applier.log');
    if (!fs.existsSync(logPath)) return { active: 0, pending: 0, declined: 0, status: 'no_log' };
    const content = fs.readFileSync(logPath, 'utf8');
    const matches = [...content.matchAll(/Active=(\d+),\s*Pending=(\d+),\s*Declined=(\d+)/g)];
    if (!matches.length) return { active: 0, pending: 0, declined: 0, status: 'no_data' };
    const last = matches[matches.length - 1];
    return {
      active: Number(last[1]),
      pending: Number(last[2]),
      declined: Number(last[3]),
      status: 'ok'
    };
  } catch {
    return { active: 0, pending: 0, declined: 0, status: 'error' };
  }
}

function getPm2Processes() {
  try {
    const raw = execSync('pm2 jlist', { encoding: 'utf8', timeout: 3000 });
    const list = JSON.parse(raw);
    return list.map((p: any) => ({
      name: p.name,
      status: p.pm2_env?.status || 'unknown',
      restarts: p.pm2_env?.restart_time || 0,
      memMb: p.monit?.memory ? Math.round(p.monit.memory / 1024 / 1024) : 0
    }));
  } catch {
    return [];
  }
}

export const GET: APIRoute = async () => {
  const [awin, cj] = await Promise.all([getAwinStats(), getCjStats()]);
  const admitad = getAdmitadStats();
  const pm2 = getPm2Processes();

  let preparedOnboard = 0;
  try {
    const onboardPath = path.resolve(process.cwd(), '../artifacts_admitad/ai_onboarded_programs.json');
    if (fs.existsSync(onboardPath)) {
      const data = JSON.parse(fs.readFileSync(onboardPath, 'utf8'));
      preparedOnboard = data.preparedCount || 0;
    }
  } catch {}

  return new Response(
    JSON.stringify({
      updatedAt: new Date().toISOString(),
      cpa: { awin, cj, admitad },
      catalog: {
        storesCount: STORES_DATA.length,
        offersCount: COUPONS_DATA.length,
        preparedOnboard
      },
      pm2
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    }
  );
};
