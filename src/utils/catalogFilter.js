/**
 * Search products against name, category, descriptions, fabric, and keywords.
 */
export function matchesSearchQuery(product, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return true;
  const terms = q.split(/\s+/).filter(Boolean);
  const haystack = [
    product.name,
    product.category,
    product.gender,
    product.shortDescription,
    product.fullDescription,
    product.fabric,
    ...(product.keywords || []),
    ...(product.colors || []).map((c) => c.name),
  ]
    .join(' ')
    .toLowerCase();

  return terms.every((term) => haystack.includes(term));
}

export const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-2500', label: 'Under ₹2,500', min: 0, max: 2499 },
  { id: '2500-4999', label: '₹2,500 – ₹4,999', min: 2500, max: 4999 },
  { id: '5000-8999', label: '₹5,000 – ₹8,999', min: 5000, max: 8999 },
  { id: '9000-plus', label: '₹9,000 & above', min: 9000, max: Infinity },
];

export const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest Arrivals' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

export function filterAndSortProducts(products, filters) {
  const {
    query = '',
    categories = [],
    genders = [],
    priceRangeId = 'all',
    sizes = [],
    colors = [],
    availability = 'all',
    sortBy = 'featured',
  } = filters;

  const priceRange = PRICE_RANGES.find((r) => r.id === priceRangeId) || PRICE_RANGES[0];

  const filtered = products.filter((product) => {
    if (query && !matchesSearchQuery(product, query)) return false;

    if (categories.length > 0 && !categories.includes(product.category)) {
      return false;
    }

    if (genders.length > 0 && !genders.includes(product.gender)) {
      return false;
    }

    if (product.price < priceRange.min || product.price > priceRange.max) {
      return false;
    }

    if (sizes.length > 0 && !sizes.some((sz) => product.sizes.includes(sz))) {
      return false;
    }

    if (
      colors.length > 0 &&
      !colors.some((col) =>
        product.colors.some((c) => c.name.toLowerCase() === col.toLowerCase())
      )
    ) {
      return false;
    }

    if (availability === 'in-stock' && product.stock <= 0) {
      return false;
    }

    if (availability === 'on-sale' && (!product.originalPrice || product.originalPrice <= product.price)) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (sortBy) {
    case 'newest':
      sorted.sort((a, b) => {
        if (a.newArrival !== b.newArrival) return a.newArrival ? -1 : 1;
        return b.id.localeCompare(a.id);
      });
      break;
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.bestSeller !== b.bestSeller) return a.bestSeller ? -1 : 1;
        return 0;
      });
      break;
  }

  return sorted;
}

export function extractAvailableFilterValues(products) {
  const categories = Array.from(new Set(products.map((p) => p.category)));
  const genders = ['Men', 'Women', 'Unisex'];
  const sizes = Array.from(new Set(products.flatMap((p) => p.sizes)));
  const colorMap = new Map();
  products.forEach((p) => {
    p.colors.forEach((c) => {
      if (!colorMap.has(c.name)) {
        colorMap.set(c.name, c.hex);
      }
    });
  });
  return {
    categories,
    genders,
    sizes,
    colors: Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex })),
  };
}
