import fs from 'node:fs';
import path from 'node:path';

let cachedLogoFiles: Set<string> | null = null;

function getLogoFilesSet(): Set<string> {
  if (cachedLogoFiles) return cachedLogoFiles;
  const candidates = [
    path.resolve(process.cwd(), 'public/logos'),
    path.resolve(process.cwd(), 'deals-portal/public/logos'),
  ];
  for (const dir of candidates) {
    try {
      if (fs.existsSync(dir)) {
        const files = fs.readdirSync(dir);
        cachedLogoFiles = new Set(files.map((f) => f.toLowerCase()));
        return cachedLogoFiles;
      }
    } catch {
      // ignore and try next candidate
    }
  }
  cachedLogoFiles = new Set();
  return cachedLogoFiles;
}

/**
 * Returns `/logos/<slug>.png` only if the file actually exists in `public/logos/`.
 * Prevents 404 network errors by returning `null` when missing.
 */
export function resolveLocalLogo(slug: string | undefined | null): string | null {
  if (!slug) return null;
  const filename = `${slug.toLowerCase()}.png`;
  return getLogoFilesSet().has(filename) ? `/logos/${slug}.png` : null;
}

