import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const require = createRequire(import.meta.url);

function requireProdPkg(pkg) {
  const candidates = [
    process.env.PROMORADAR_NODE_MODULES ? path.join(process.env.PROMORADAR_NODE_MODULES, pkg) : '',
    path.join('/var/www/promoradar.store/ssr/node_modules', pkg),
    path.join(ROOT, 'deals-portal/node_modules', pkg),
    pkg,
  ].filter(Boolean);
  for (const c of candidates) {
    try { return require(c); } catch {}
  }
  return require(pkg);
}

const Database = requireProdPkg('better-sqlite3');

const DEFAULT_DB_PATH = process.env.BLOG_DB_PATH
  ? path.resolve(process.env.BLOG_DB_PATH)
  : path.join(ROOT, 'core/data/blog.sqlite');

const DEFAULT_MODELS = {
  writer: 'qwen/qwen4-35b-a3b',
  judge: 'qwen/qwen4-35b-a3b',
  embed: '',
};

const MIN_SPACING_MS = 4500; // ~13 RPM max, keeping safely under ~12 RPM with retry jitter
const MAX_RETRIES = 2;
let lastRequestAt = 0;

/**
 * Loads .env variables from repo root without clobbering existing process.env.
 */
export function loadDotEnv(envPath = path.join(ROOT, '.env')) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

export function loadBlogSettings(dbPath = DEFAULT_DB_PATH) {
  const settings = {
    auto_publish_daily: true,
    auto_publish_guides: false,
    daily_post_limit: 3,
    dedup_threshold: 0.85,
    nim_writer_model: DEFAULT_MODELS.writer,
    nim_judge_model: DEFAULT_MODELS.judge,
    nim_embed_model: DEFAULT_MODELS.embed,
  };
  if (fs.existsSync(dbPath)) {
    let db;
    try {
      db = new Database(dbPath, { readonly: true });
      const rows = db.prepare('SELECT key, value_json FROM blog_settings').all();
      for (const r of rows) {
        try {
          settings[r.key] = JSON.parse(r.value_json);
        } catch {
          settings[r.key] = r.value_json;
        }
      }
    } catch {
      // Fall back to defaults if table not yet ready
    } finally {
      try { db?.close(); } catch {}
    }
  }
  if (process.env.NIM_WRITER_MODEL) settings.nim_writer_model = process.env.NIM_WRITER_MODEL;
  if (process.env.NIM_JUDGE_MODEL) settings.nim_judge_model = process.env.NIM_JUDGE_MODEL;
  if (process.env.NIM_EMBED_MODEL) settings.nim_embed_model = process.env.NIM_EMBED_MODEL;
  return settings;
}

function getProviders() {
  loadDotEnv();
  const providers = [];
  const nimKey = process.env.NVIDIA_NIM_API_KEY || process.env.NVIDIA_API_KEY || '';
  if (nimKey) {
    providers.push({
      name: 'nvidia-nim',
      baseUrl: (process.env.NVIDIA_NIM_BASE_URL || 'https://integrate.api.nvidia.com/v1').replace(/\/+$/, ''),
      apiKey: nimKey,
      isPrimary: true,
    });
  }
  if (process.env.DEEPSEEK_API_KEY) {
    providers.push({
      name: 'deepseek',
      baseUrl: (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/+$/, ''),
      apiKey: process.env.DEEPSEEK_API_KEY,
      fallbackModel: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
      isPrimary: false,
    });
  }
  if (process.env.GROQ_API_KEY) {
    providers.push({
      name: 'groq',
      baseUrl: (process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/+$/, ''),
      apiKey: process.env.GROQ_API_KEY,
      fallbackModel: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      isPrimary: false,
    });
  }
  return providers;
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitRateLimit() {
  const now = Date.now();
  const elapsed = now - lastRequestAt;
  if (elapsed < MIN_SPACING_MS) {
    await sleep(MIN_SPACING_MS - elapsed);
  }
  lastRequestAt = Date.now();
}

function isRetryableStatus(status) {
  return status === 429 || status >= 500;
}

function isFallbackStatus(status) {
  return status === 401 || status === 403 || status === 429 || status >= 500;
}

function extractJsonObject(text) {
  const raw = String(text || '').trim();
  if (!raw) throw new Error('Empty LLM response');
  // Direct parse
  try {
    return JSON.parse(raw);
  } catch {}
  // Fenced ```json ... ```
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) {
    try {
      return JSON.parse(fence[1].trim());
    } catch {}
  }
  // Outermost {...}
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return JSON.parse(raw.slice(start, end + 1));
  }
  throw new Error('Could not parse JSON object from LLM output');
}

async function callChatCompletion(provider, model, messages, opts = {}) {
  const url = `${provider.baseUrl}/chat/completions`;
  const body = {
    model,
    messages,
    temperature: opts.temperature ?? 0.35,
    max_tokens: opts.maxTokens ?? 8192,
  };
  if (opts.jsonMode !== false) {
    body.response_format = { type: 'json_object' };
  }

  let lastErr;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    await waitRateLimit();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 90000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${provider.apiKey}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        const errText = (await res.text().catch(() => '')).slice(0, 400);
        const err = new Error(`[${provider.name}] HTTP ${res.status}: ${errText}`);
        err.status = res.status;
        if (isRetryableStatus(res.status) && attempt < MAX_RETRIES) {
          const delay = 2000 * Math.pow(2, attempt);
          await sleep(delay);
          lastErr = err;
          continue;
        }
        throw err;
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || '';
      const usage = data?.usage || {};
      return {
        provider: provider.name,
        model,
        content,
        promptTokens: usage.prompt_tokens ?? null,
        completionTokens: usage.completion_tokens ?? null,
      };
    } catch (err) {
      clearTimeout(timeout);
      lastErr = err;
      if (attempt < MAX_RETRIES && (!err.status || isRetryableStatus(err.status))) {
        await sleep(2000 * Math.pow(2, attempt));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

/**
 * Calls configured LLM providers with rate limiting, retries, and fallback, returning parsed JSON.
 */
export async function generateJson(messages, opts = {}) {
  const settings = loadBlogSettings();
  const providers = getProviders();
  if (providers.length === 0) {
    const err = new Error('No LLM API key configured (set NVIDIA_NIM_API_KEY / NVIDIA_API_KEY, DEEPSEEK_API_KEY, or GROQ_API_KEY).');
    err.code = 'MISSING_LLM_KEY';
    throw err;
  }

  const preferredModel = opts.model || settings.nim_writer_model || DEFAULT_MODELS.writer;
  let lastErr;

  for (let i = 0; i < providers.length; i++) {
    const p = providers[i];
    const model = p.isPrimary ? preferredModel : (p.fallbackModel || preferredModel);
    try {
      const resp = await callChatCompletion(p, model, messages, { ...opts, jsonMode: opts.jsonMode !== false });
      const parsed = extractJsonObject(resp.content);
      return {
        data: parsed,
        model: resp.model,
        provider: resp.provider,
        promptTokens: resp.promptTokens,
        completionTokens: resp.completionTokens,
      };
    } catch (err) {
      lastErr = err;
      const canFallback = i < providers.length - 1 && (!err.status || isFallbackStatus(err.status));
      if (canFallback) {
        console.warn(`[llm_router] ${p.name} failed (${err.message}); falling back...`);
        continue;
      }
      // If JSON response_format was rejected with 400, retry once without jsonMode
      if (err.status === 400 && opts.jsonMode !== false && !opts._retriedNoJsonMode) {
        return generateJson(messages, { ...opts, jsonMode: false, _retriedNoJsonMode: true });
      }
      throw err;
    }
  }
  throw lastErr;
}

/**
 * Evaluates article quality and factual grounding using the judge model.
 */
export async function judgeQuality(messages, opts = {}) {
  const settings = loadBlogSettings();
  const judgeModel = opts.model || settings.nim_judge_model || DEFAULT_MODELS.judge;
  return generateJson(messages, {
    ...opts,
    model: judgeModel,
    temperature: 0.1,
    maxTokens: 1500,
  });
}

/**
 * Creates a dense embedding vector via NVIDIA NIM. Gracefully returns null if unavailable.
 */
export async function createEmbedding(text, opts = {}) {
  loadDotEnv();
  const settings = loadBlogSettings();
  const nimKey = process.env.NVIDIA_NIM_API_KEY || process.env.NVIDIA_API_KEY || '';
  if (!nimKey) return null;

  const baseUrl = (process.env.NVIDIA_NIM_BASE_URL || 'https://integrate.api.nvidia.com/v1').replace(/\/+$/, '');
  const model = opts.model ?? settings.nim_embed_model ?? DEFAULT_MODELS.embed;
  if (!model) return null;
  const input = String(text || '').slice(0, 4000).trim();
  if (!input) return null;

  try {
    await waitRateLimit();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 25000);
    const res = await fetch(`${baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${nimKey}`,
      },
      body: JSON.stringify({
        model,
        input: [input],
        input_type: 'passage',
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const data = await res.json();
    const vec = data?.data?.[0]?.embedding;
    if (Array.isArray(vec) && vec.length > 0 && typeof vec[0] === 'number') {
      return vec;
    }
    return null;
  } catch {
    return null;
  }
}

export function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

