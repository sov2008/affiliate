import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const DEALS_PORTAL = path.join(ROOT, 'deals-portal');

function resolveNodeModulesDirs() {
  return [
    process.env.PROMORADAR_NODE_MODULES,
    '/var/www/promoradar.store/ssr/node_modules',
    path.join(DEALS_PORTAL, 'node_modules'),
  ].filter(Boolean);
}

function resolveTsxBin() {
  for (const dir of resolveNodeModulesDirs()) {
    const candidate = path.join(dir, 'tsx', 'dist', 'cli.mjs');
    if (fs.existsSync(candidate)) return candidate;
  }
  return path.join(DEALS_PORTAL, 'node_modules', 'tsx', 'dist', 'cli.mjs');
}

/**
 * Renders one or more blog WebP previews via deals-portal/src/lib/blogOgRenderer.ts.
 * @param {Array<object>} items
 * @returns {Array<{slug: string, filePath: string, publicPath: string, bytes: number}>}
 */
export function renderBlogPreviewsBatch(items) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const nodeModulesDirs = resolveNodeModulesDirs();
  const activeNmDir = nodeModulesDirs.find((d) => fs.existsSync(path.join(d, 'satori'))) || path.join(DEALS_PORTAL, 'node_modules');
  const ssrBase = path.dirname(activeNmDir);

  const srcRendererPath = path.join(DEALS_PORTAL, 'src', 'lib', 'blogOgRenderer.ts');
  const useTempRendererCopy = ssrBase !== DEALS_PORTAL && fs.existsSync(activeNmDir);
  const tmpRenderer = path.join(ssrBase, `.tmp_og_renderer_${process.pid}.ts`);
  const effectiveRendererPath = useTempRendererCopy ? tmpRenderer : srcRendererPath;
  if (useTempRendererCopy) {
    fs.copyFileSync(srcRendererPath, tmpRenderer);
  }

  const rendererUrl = pathToFileURL(effectiveRendererPath).href;
  const runnerScript = `
import { renderBlogPreview } from ${JSON.stringify(rendererUrl)};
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

  const tmpRunner = path.join(ssrBase, `.tmp_og_runner_${process.pid}.mts`);
  fs.writeFileSync(tmpRunner, runnerScript, 'utf8');

  const nodePath = nodeModulesDirs
    .concat(process.env.NODE_PATH ? [process.env.NODE_PATH] : [])
    .join(path.delimiter);
  const tsxBin = resolveTsxBin();

  try {
    const out = execFileSync(process.execPath, [tsxBin, tmpRunner], {
      cwd: ssrBase,
      input: JSON.stringify(items),
      encoding: 'utf8',
      env: { ...process.env, PROMORADAR_ROOT: ROOT, NODE_PATH: nodePath },
      maxBuffer: 10 * 1024 * 1024,
    });
    return JSON.parse(out.trim());
  } finally {
    try { fs.unlinkSync(tmpRunner); } catch {}
    if (useTempRendererCopy) {
      try { fs.unlinkSync(tmpRenderer); } catch {}
    }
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

