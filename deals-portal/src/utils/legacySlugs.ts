const LEGACY_SLUG_PATTERNS = [
  /(?:^|-)default-payout(?:-|$)/,
  /(?:^|-)program-terms?(?:-|$)/,
  /(?:^|-)cpa(?:-|$)/,
  /^mark-formelle(?:-|$)/,
  /-(?:kz|ru|by)$/
];

export function isLegacyRemovedSlug(slug: string): boolean {
  const normalized = slug.trim().toLowerCase();
  return LEGACY_SLUG_PATTERNS.some(pattern => pattern.test(normalized));
}
