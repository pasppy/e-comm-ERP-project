export const CATEGORIES = [
  {
    id: 'mens-clothing',
    slug: 'mens-clothing',
    name: "Men's Clothing",
    subtitle: 'Tailored silhouettes & utility essentials',
    type: 'gender',
    genderFilter: 'Men',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&h=1125&q=85',
  },
  {
    id: 'womens-clothing',
    slug: 'womens-clothing',
    name: "Women's Clothing",
    subtitle: 'Fluid drapery & structured staples',
    type: 'gender',
    genderFilter: 'Women',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&h=1125&q=85',
  },
  {
    id: 't-shirts',
    slug: 't-shirts',
    name: 'T-Shirts',
    subtitle: 'Heavyweight organic cotton jersey',
    type: 'category',
    categoryFilter: 'T-Shirts',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&h=1125&q=85',
  },
  {
    id: 'shirts',
    slug: 'shirts',
    name: 'Shirts',
    subtitle: 'Crisp poplin & washed European linen',
    type: 'category',
    categoryFilter: 'Shirts',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&h=1125&q=85',
  },
  {
    id: 'hoodies',
    slug: 'hoodies',
    name: 'Hoodies',
    subtitle: '420 GSM loopback French terry',
    type: 'category',
    categoryFilter: 'Hoodies',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=900&h=1125&q=85',
  },
  {
    id: 'trousers',
    slug: 'trousers',
    name: 'Trousers',
    subtitle: 'Pleated wool blends & wide-leg chinos',
    type: 'category',
    categoryFilter: 'Trousers',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&h=1125&q=85',
  },
  {
    id: 'jackets',
    slug: 'jackets',
    name: 'Jackets',
    subtitle: 'Architectural coats & weatherproof layers',
    type: 'category',
    categoryFilter: 'Jackets',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&h=1125&q=85',
  },
];

export const ALL_PRODUCT_CATEGORIES = [
  'T-Shirts',
  'Shirts',
  'Hoodies',
  'Sweatshirts',
  'Jeans',
  'Trousers',
  'Jackets',
  "Women's Tops",
  'Dresses',
];

export const CATEGORY_SLUG_MAP = {
  'mens-clothing': { label: "Men's Clothing", gender: 'Men' },
  'womens-clothing': { label: "Women's Clothing", gender: 'Women' },
  't-shirts': { label: 'T-Shirts', category: 'T-Shirts' },
  shirts: { label: 'Shirts', category: 'Shirts' },
  hoodies: { label: 'Hoodies', category: 'Hoodies' },
  sweatshirts: { label: 'Sweatshirts', category: 'Sweatshirts' },
  jeans: { label: 'Jeans', category: 'Jeans' },
  trousers: { label: 'Trousers', category: 'Trousers' },
  jackets: { label: 'Jackets', category: 'Jackets' },
  'womens-tops': { label: "Women's Tops", category: "Women's Tops" },
  dresses: { label: 'Dresses', category: 'Dresses' },
};

export function categoryToSlug(categoryName) {
  const entry = Object.entries(CATEGORY_SLUG_MAP).find(
    ([, val]) => val.category?.toLowerCase() === categoryName.toLowerCase()
  );
  return entry ? entry[0] : categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}
