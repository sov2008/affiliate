#!/usr/bin/env node
/**
 * Build-time Logo Luminance & Contrast Classifier
 * Generates deals-portal/src/data/logoManifest.json for Dark/Light adaptive rendering.
 */
const fs = require('node:fs');
const path = require('node:path');

const LOGOS_DIR = path.resolve(__dirname, '../deals-portal/public/logos');
const OUT_FILE = path.resolve(__dirname, '../deals-portal/src/data/logoManifest.json');

function classifySvg(content) {
  const lower = content.toLowerCase();
  const hasWhite = /#fff\b|#ffffff\b|fill="white"|fill:\s*white|rgb\(255,\s*255,\s*255\)/.test(lower);
  const hasBlack = /#000\b|#000000\b|fill="black"|fill:\s*black|rgb\(0,\s*0,\s*0\)/.test(lower);
  if (hasWhite && !hasBlack) return 'light-mono';
  if (hasBlack && !hasWhite) return 'dark-mono';
  return 'color-transparent';
}

function main() {
  if (!fs.existsSync(LOGOS_DIR)) {
    fs.writeFileSync(OUT_FILE, '{}', 'utf8');
    console.log('⚠️ public/logos not found, wrote empty logoManifest.json');
    return;
  }

  const files = fs.readdirSync(LOGOS_DIR);
  const manifest = {};
  const counts = { 'light-mono': 0, 'dark-mono': 0, 'color-transparent': 0 };

  for (const file of files) {
    const fullPath = path.join(LOGOS_DIR, file);
    if (!fs.statSync(fullPath).isFile() || fs.statSync(fullPath).size < 50) continue;
    const lower = file.toLowerCase();
    const dot = lower.lastIndexOf('.');
    if (dot === -1) continue;
    const slug = lower.slice(0, dot);
    const ext = lower.slice(dot + 1);
    if (!['png', 'svg', 'webp', 'jpg'].includes(ext)) continue;

    let tone = 'color-transparent';
    if (ext === 'svg') {
      tone = classifySvg(fs.readFileSync(fullPath, 'utf8'));
    }

    if (!manifest[slug] || ext === 'png') {
      manifest[slug] = { src: `/logos/${file}`, tone };
      counts[tone] = (counts[tone] || 0) + 1;
    }
  }

  fs.writeFileSync(OUT_FILE, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`✅ Built logoManifest.json (${Object.keys(manifest).length} logos):`, counts);
}

main();

