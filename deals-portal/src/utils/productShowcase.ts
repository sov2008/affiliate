export interface ProductShowcaseCandidate {
  id?: string;
  storeSlug?: string;
  title?: string;
  description?: string;
}

const RESTRICTED_PRODUCT_COPY =
  /\b(?:945[\s-]*industries|weapon|weapons|firearm|firearms|gun|guns|pistol|pistols|rifle|rifles|ammo|ammunition|knife|knives|blade|blades|sword|swords|crossbow|crossbows|taser|holster|holsters|concealed[\s-]*carry|concealment|kydex|tactical[\s-]+(?:bag|bags|pack|packs|sling|carry|gear))\b/i;

export function isBrandSafeProduct(product: ProductShowcaseCandidate): boolean {
  const storeKey = (product.storeSlug || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (storeKey === '945industries') return false;

  const copy = `${product.title || ''} ${product.description || ''}`;
  return !RESTRICTED_PRODUCT_COPY.test(copy);
}

export function selectDiverseProducts<T extends ProductShowcaseCandidate>(
  products: readonly T[],
  limit = 8,
  maxPerStore = 2
): T[] {
  const selected: T[] = [];
  const storeCounts = new Map<string, number>();
  const seenIds = new Set<string>();

  for (const product of products) {
    if (!isBrandSafeProduct(product)) continue;
    if (product.id && seenIds.has(product.id)) continue;

    const storeKey = (product.storeSlug || product.title || 'unknown')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    const storeCount = storeCounts.get(storeKey) || 0;
    if (storeCount >= maxPerStore) continue;

    selected.push(product);
    storeCounts.set(storeKey, storeCount + 1);
    if (product.id) seenIds.add(product.id);
    if (selected.length >= limit) break;
  }

  return selected;
}
