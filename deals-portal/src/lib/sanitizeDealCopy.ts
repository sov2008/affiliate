/**
 * Strips raw affiliate network GEO suffixes from merchant display names
 * without altering canonical slugs or tracking URLs.
 */
export function cleanMerchantDisplayName(name: string): string {
  if (!name) return '';
  return name
    .replace(/\s+(?:ES\s+PT|MX\s+BR|US\s+CA|Many\s+GEOs|UAE|GCC|LATAM|WW|Global|UK|US|CA|DE|FR|ES|PT|IT|NL|PL|CZ|AU|UA|BR|MX|RO|TR|IN|ID|SA|KW|QA)\b(?:\s+(?:ES|PT|MX|BR|US|CA|UK|DE|FR|PL|UAE))?$/i, '')
    .trim();
}

/**
 * Normalizes bare lowercase feed titles (e.g. "5% off", "up to 5% off")
 * into crisp Title Case headlines.
 */
export function normalizeDealTitle(title: string, merchantName?: string, discount?: string): string {
  if (!title) return merchantName ? `Verified Offer at ${merchantName}` : 'Verified Partner Offer';
  const trimmed = title.trim();
  if (/^(?:up to\s+)?\d+%\s+off$/i.test(trimmed) || trimmed.length < 18) {
    const titled = trimmed.replace(/\b\w/g, (c) => c.toUpperCase());
    return merchantName ? `${titled} at ${cleanMerchantDisplayName(merchantName)}` : titled;
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/**
 * Sanitizes deal descriptions so raw promo codes are never leaked in plain text
 * above masked "Reveal Code & Shop" buttons.
 */
export function sanitizeDealDescription(description: string, code?: string | null): string {
  if (!description) return '';
  const trimmedCode = (code || '').trim();
  if (!trimmedCode || /^(?:none|deal|auto|n\/a)$/i.test(trimmedCode)) {
    return description;
  }
  const escaped = trimmedCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return description
    .replace(new RegExp(`\\b(?:use|enter|apply)\\s+(?:promo\\s+)?code\\s+${escaped}\\b`, 'gi'), 'Apply the verified promo code')
    .replace(new RegExp(`\\b${escaped}\\b`, 'g'), 'this verified code');
}

