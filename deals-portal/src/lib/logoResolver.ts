// Build-time manifest of all local logo assets in public/logos/
// Works identically in astro dev, astro build, and production SSR runtime.
const logoModules = import.meta.glob('/public/logos/*.{png,svg,webp,jpg}', { eager: false });

const LOGO_MAP = new Map<string, string>();
for (const fullPath of Object.keys(logoModules)) {
  const filename = fullPath.split('/').pop();
  if (!filename) continue;
  const lower = filename.toLowerCase();
  const dotIdx = lower.lastIndexOf('.');
  if (dotIdx === -1) continue;
  const slug = lower.slice(0, dotIdx);
  // Prefer .png > .svg > .webp > .jpg if multiple exist
  if (!LOGO_MAP.has(slug) || lower.endsWith('.png')) {
    LOGO_MAP.set(slug, `/logos/${filename}`);
  }
}

/**
 * Returns `/logos/<filename>` only if the asset exists in `public/logos/`.
 * Prevents 404 network errors by returning `null` when missing.
 */
export function resolveLocalLogo(slug: string | undefined | null): string | null {
  if (!slug) return null;
  return LOGO_MAP.get(slug.toLowerCase()) || null;
}
