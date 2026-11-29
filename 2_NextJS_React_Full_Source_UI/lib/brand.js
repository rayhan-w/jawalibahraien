// Brand helpers: URL slugs like morslon.com/brand/porodo
export function brandSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function sameBrand(a, b) {
  return brandSlug(a) === brandSlug(b);
}

// Distinct brands with product count + a representative image, from a product list
export function brandsFromProducts(products) {
  const map = new Map();
  for (const p of products || []) {
    const name = (p.brand || '').trim();
    if (!name) continue;
    const slug = brandSlug(name);
    if (!map.has(slug)) {
      map.set(slug, { name, slug, count: 0, image: p.image || '' });
    }
    const entry = map.get(slug);
    entry.count += 1;
    if (!entry.image && p.image) entry.image = p.image;
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
