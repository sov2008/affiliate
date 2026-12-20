import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const DEALS_PORTAL = path.join(ROOT, 'deals-portal');
const TSX_BIN = path.join(DEALS_PORTAL, 'node_modules', 'tsx', 'dist', 'cli.mjs');

/**
 * Renders one or more blog WebP previews via deals-portal/src/lib/blogOgRenderer.ts.
 * @param {Array<object>} items
 * @returns {Array<{slug: string, filePath: string, publicPath: string, bytes: number}>}
 */
export function renderBlogPreviewsBatch(items) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const runnerScript = `
import { renderBlogPreview } from './src/lib/blogOgRenderer.ts';
const raw = await new Promise((resolve, reject) => {
  let buf = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (c) => { buf += c; });
  process.stdin.on('end', () => resolve(buf));
  process.stdin.on('error', reject);
});
const items = JSON.parse(raw);
const results = [];
for (const item of items) {
  results.push(await renderBlogPreview(item));
}
process.stdout.write(JSON.stringify(results));
`;

  const tmpRunner = path.join(ROOT, 'core/data/.tmp_og_runner.mts');
  fs.mkdirSync(path.dirname(tmpRunner), { recursive: true });
  const adjustedRunner = runnerScript.replace(
    './src/lib/blogOgRenderer.ts',
    '../../deals-portal/src/lib/blogOgRenderer.ts'
  );
  fs.writeFileSync(tmpRunner, adjustedRunner, 'utf8');

  try {
    const out = execFileSync(process.execPath, [TSX_BIN, tmpRunner], {
      cwd: DEALS_PORTAL,
      input: JSON.stringify(items),
      encoding: 'utf8',
      env: process.env,
      maxBuffer: 10 * 1024 * 1024,
    });
    return JSON.parse(out.trim());
  } finally {
    try { fs.unlinkSync(tmpRunner); } catch {}
  }
}

export function renderSingleBlogPreview(item) {
  const [result] = renderBlogPreviewsBatch([item]);
  return result;
}

// CLI mode: node scripts/blog/render_og.mjs --json '{"slug":...}' or --file items.json
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  let items = [];
  const jsonArg = args.find((a) => a.startsWith('--json='));
  const fileArg = args.find((a) => a.startsWith('--file='));
  if (jsonArg) {
    const parsed = JSON.parse(jsonArg.slice('--json='.length));
    items = Array.isArray(parsed) ? parsed : [parsed];
  } else if (fileArg) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(fileArg.slice('--file='.length)), 'utf8'));
    items = Array.isArray(parsed) ? parsed : [parsed];
  } else {
    console.error('Usage: node scripts/blog/render_og.mjs --json=\'{...}\' | --file=items.json');
    process.exit(1);
  }
  const results = renderBlogPreviewsBatch(items);
  console.log(JSON.stringify(results, null, 2));
}

