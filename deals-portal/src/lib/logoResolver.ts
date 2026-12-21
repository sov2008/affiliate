import logoManifest from '../data/logoManifest.json';

export interface LogoEntry {
  src: string;
  tone: 'light-mono' | 'dark-mono' | 'color-transparent' | 'opaque-light' | 'opaque-dark';
}

const MANIFEST = logoManifest as Record<string, LogoEntry>;

// Fallback build-time glob in case logoManifest.json is stale
const logoModules = import.meta.glob('/public/logos/*.{png,svg,webp,jpg}', { eager: false });
const GLOB_MAP = new Map<string, string>();
for (const fullPath of Object.keys(logoModules)) {
  const filename = fullPath.split('/').pop();
  if (!filename) continue;
  const lower = filename.toLowerCase();
  const dotIdx = lower.lastIndexOf('.');
  if (dotIdx === -1) continue;
  const slug = lower.slice(0, dotIdx);
  if (!GLOB_MAP.has(slug) || lower.endsWith('.png')) {
    GLOB_MAP.set(slug, `/logos/${filename}`);
  }
}

const SAFE_TRAILING_SUFFIXES = [
  '-stores-and',
  '-and',
  '-stores',
  '-official',
  '-global',
  '-shop',
  '-online',
];

function lookupExact(key: string): LogoEntry | null {
  if (MANIFEST[key]) return MANIFEST[key];
  const globSrc = GLOB_MAP.get(key);
  return globSrc ? { src: globSrc, tone: 'color-transparent' } : null;
}

export function resolveLogoEntry(slug: string | undefined | null): LogoEntry | null {
  if (!slug) return null;
  const key = slug.toLowerCase();
  const exact = lookupExact(key);
  if (exact) return exact;

  for (const suffix of SAFE_TRAILING_SUFFIXES) {
    if (key.endsWith(suffix)) {
      const trimmed = key.slice(0, -suffix.length);
      if (trimmed.length >= 4) {
        const match = lookupExact(trimmed);
        if (match) return match;
      }
    }
  }
  return null;
}

/**
 * Returns `/logos/<filename>` only if the asset exists in `public/logos/`.
 * Prevents 404 network errors by returning `null` when missing.
 */
export function resolveLocalLogo(slug: string | undefined | null): string | null {
  return resolveLogoEntry(slug)?.src || null;
}
