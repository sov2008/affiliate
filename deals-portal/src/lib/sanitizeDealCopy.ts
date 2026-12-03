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

