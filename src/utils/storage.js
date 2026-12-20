export const STORAGE_KEYS = {
  CART: 'kora_cart_v1',
  BUY_NOW: 'kora_buy_now_v1',
  ADDRESSES: 'kora_addresses_v1',
  SELECTED_ADDRESS_ID: 'kora_selected_address_v1',
  ORDERS: 'kora_orders_v1',
  PROFILE: 'kora_profile_v1',
  WISHLIST: 'kora_wishlist_v1',
  PROMO_CODE: 'kora_promo_v1',
  PRODUCTS: 'kora_products_v1',
  PROMOS: 'kora_promos_v1',
};

export const DEFAULT_PROMOS = [
  {
    id: 'promo_kora10',
    code: 'KORA10',
    type: 'percent',
    value: 10,
    minSubtotal: 2999,
    active: true,
    description: '10% off on orders ₹2,999+',
  },
  {
    id: 'promo_atelier500',
    code: 'ATELIER500',
    type: 'flat',
    value: 500,
    minSubtotal: 4999,
    active: true,
    description: 'Flat ₹500 off on orders ₹4,999+',
  },
];

export const DEFAULT_PROFILE = {
  name: 'Aarav Mehta',
  email: 'aarav.mehta@example.in',
  phone: '+91 98204 51729',
  memberSince: 'March 2025',
  preferredCity: 'Kolkata',
  tier: 'Atelier Member',
};

export const DEFAULT_ADDRESSES = [
  {
    id: 'addr_default_1',
    fullName: 'Aarav Mehta',
    mobile: '9820451729',
    house: 'Apt 402, Amber Crest',
    street: '12th Main Road, Indiranagar',
    city: 'Kolkata',
    state: 'Karnataka',
    pinCode: '560038',
    instructions: 'Leave with reception desk if unavailable.',
    isDefault: true,
  },
  {
    id: 'addr_default_2',
    fullName: 'Aarav Mehta',
    mobile: '9820451729',
    house: 'Studio 18, Level 3, WeWork Enam',
    street: 'Bandra Kurla Complex',
    city: 'Mumbai',
    state: 'Maharashtra',
    pinCode: '400051',
    instructions: 'Weekday office delivery between 10 AM – 6 PM.',
    isDefault: false,
  },
];

/**
 * Safely read and parse JSON from localStorage with a validator/fallback.
 */
export function readStorage(key, fallback, validator) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      return fallback;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

/**
 * Safely serialize and store JSON into localStorage.
 */
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode failures gracefully
  }
}

/**
 * Initialize key on first load if missing, otherwise read validated value.
 */
export function readOrSeedStorage(key, seedValue, validator) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      writeStorage(key, seedValue);
      return seedValue;
    }
    const parsed = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      writeStorage(key, seedValue);
      return seedValue;
    }
    return parsed;
  } catch {
    writeStorage(key, seedValue);
    return seedValue;
  }
}
