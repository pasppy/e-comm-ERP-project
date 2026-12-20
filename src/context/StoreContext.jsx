import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { PRODUCTS } from "../data/products";
import { generateId, generateOrderId } from "../utils/formatters";
import {
  DEFAULT_ADDRESSES,
  DEFAULT_PROFILE,
  DEFAULT_PROMOS,
  readOrSeedStorage,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from "../utils/storage";

const StoreContext = createContext(null);

function slugifyText(text) {
  return (
    String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "garment"
  );
}

function ensureUniqueSlug(desiredSlug, products, ignoreId = null) {
  const base = slugifyText(desiredSlug);
  const taken = new Set(
    products.filter((p) => p.id !== ignoreId).map((p) => p.slug),
  );
  if (!taken.has(base)) return base;
  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

function isValidProductsArray(val) {
  return (
    Array.isArray(val) &&
    val.length > 0 &&
    val.every(
      (p) =>
        p &&
        typeof p.id === "string" &&
        typeof p.name === "string" &&
        typeof p.slug === "string" &&
        typeof p.price === "number" &&
        Array.isArray(p.images) &&
        Array.isArray(p.sizes) &&
        Array.isArray(p.colors),
    )
  );
}

function isValidPromosArray(val) {
  return (
    Array.isArray(val) &&
    val.every(
      (pr) =>
        pr &&
        typeof pr.id === "string" &&
        typeof pr.code === "string" &&
        (pr.type === "percent" || pr.type === "flat") &&
        typeof pr.value === "number",
    )
  );
}

function isValidCartItem(item) {
  return (
    item &&
    typeof item.productId === "string" &&
    typeof item.quantity === "number" &&
    item.quantity >= 1
  );
}

function isValidCartArray(val) {
  return Array.isArray(val) && val.every(isValidCartItem);
}

function isValidAddressArray(val) {
  return (
    Array.isArray(val) &&
    val.every(
      (addr) =>
        addr &&
        typeof addr.id === "string" &&
        typeof addr.fullName === "string" &&
        typeof addr.city === "string" &&
        typeof addr.pinCode === "string",
    )
  );
}

function isValidOrdersArray(val) {
  return (
    Array.isArray(val) &&
    val.every((o) => o && typeof o.id === "string" && Array.isArray(o.items))
  );
}

function makeVariantKey(productId, size, color) {
  return `${productId}__${size || "ONE"}__${color || "DEFAULT"}`;
}

function hydrateItems(rawItems, productMap) {
  return rawItems
    .map((item) => {
      const product = productMap.get(item.productId);
      if (!product) return null;
      const unitPrice = product.price;
      const originalUnitPrice = product.originalPrice || product.price;
      return {
        ...item,
        product,
        unitPrice,
        originalUnitPrice,
        lineTotal: unitPrice * item.quantity,
        lineOriginalTotal: originalUnitPrice * item.quantity,
      };
    })
    .filter(Boolean);
}

function computeSummary(
  detailedItems,
  promoCode = "",
  promos = DEFAULT_PROMOS,
) {
  const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const mrpTotal = detailedItems.reduce(
    (sum, item) => sum + item.lineOriginalTotal,
    0,
  );
  const productSavings = Math.max(0, mrpTotal - subtotal);

  const normalizedPromo = (promoCode || "").trim().toUpperCase();
  let promoDiscount = 0;
  let promoApplied = false;
  let promoReason = "";

  if (normalizedPromo) {
    const matchedPromo = promos.find(
      (pr) => pr.active && pr.code.toUpperCase() === normalizedPromo,
    );
    if (matchedPromo) {
      if (subtotal >= matchedPromo.minSubtotal) {
        promoDiscount =
          matchedPromo.type === "percent"
            ? Math.round(subtotal * (matchedPromo.value / 100))
            : Math.min(subtotal, matchedPromo.value);
        promoApplied = true;
      } else if (subtotal > 0) {
        const rewardLabel =
          matchedPromo.type === "percent"
            ? `${matchedPromo.value}% off`
            : `₹${matchedPromo.value} off`;
        promoReason = `Add items worth ₹${matchedPromo.minSubtotal.toLocaleString("en-IN")}+ to unlock ${matchedPromo.code} (${rewardLabel}).`;
      }
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - promoDiscount);
  const freeShippingThreshold = 2499;
  const shippingCharge =
    detailedItems.length === 0
      ? 0
      : discountedSubtotal >= freeShippingThreshold
        ? 0
        : 149;

  const totalPayable = discountedSubtotal + shippingCharge;
  const amountForFreeShipping = Math.max(
    0,
    freeShippingThreshold - discountedSubtotal,
  );

  return {
    subtotal,
    mrpTotal,
    productSavings,
    promoCode: normalizedPromo,
    promoApplied,
    promoDiscount,
    promoReason,
    shippingCharge,
    totalPayable,
    freeShippingThreshold,
    amountForFreeShipping,
  };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() =>
    readOrSeedStorage(STORAGE_KEYS.PRODUCTS, PRODUCTS, isValidProductsArray),
  );
  const [promos, setPromos] = useState(() =>
    readOrSeedStorage(STORAGE_KEYS.PROMOS, DEFAULT_PROMOS, isValidPromosArray),
  );
  const [cart, setCart] = useState(() =>
    readStorage(STORAGE_KEYS.CART, [], isValidCartArray),
  );
  const [buyNowItem, setBuyNowItem] = useState(() =>
    readStorage(
      STORAGE_KEYS.BUY_NOW,
      null,
      (v) => v === null || isValidCartItem(v),
    ),
  );
  const [addresses, setAddresses] = useState(() =>
    readOrSeedStorage(
      STORAGE_KEYS.ADDRESSES,
      DEFAULT_ADDRESSES,
      isValidAddressArray,
    ),
  );
  const [selectedAddressId, setSelectedAddressId] = useState(() => {
    const saved = readStorage(
      STORAGE_KEYS.SELECTED_ADDRESS_ID,
      null,
      (v) => typeof v === "string",
    );
    if (saved) return saved;
    const seeded = readOrSeedStorage(
      STORAGE_KEYS.ADDRESSES,
      DEFAULT_ADDRESSES,
      isValidAddressArray,
    );
    return seeded[0]?.id || null;
  });
  const [orders, setOrders] = useState(() =>
    readStorage(STORAGE_KEYS.ORDERS, [], isValidOrdersArray),
  );
  const [profile, setProfile] = useState(() =>
    readOrSeedStorage(
      STORAGE_KEYS.PROFILE,
      DEFAULT_PROFILE,
      (v) => v && typeof v.name === "string" && typeof v.email === "string",
    ),
  );
  const [wishlist, setWishlist] = useState(() =>
    readStorage(STORAGE_KEYS.WISHLIST, [], (v) => Array.isArray(v)),
  );
  const [promoCode, setPromoCode] = useState(() =>
    readStorage(STORAGE_KEYS.PROMO_CODE, "", (v) => typeof v === "string"),
  );

  // Sync states to LocalStorage
  useEffect(() => {
    writeStorage(STORAGE_KEYS.PRODUCTS, products);
  }, [products]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PROMOS, promos);
  }, [promos]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    if (buyNowItem) {
      writeStorage(STORAGE_KEYS.BUY_NOW, buyNowItem);
    } else {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.BUY_NOW);
      } catch {
        // Ignore storage error
      }
    }
  }, [buyNowItem]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  useEffect(() => {
    if (selectedAddressId) {
      writeStorage(STORAGE_KEYS.SELECTED_ADDRESS_ID, selectedAddressId);
    }
  }, [selectedAddressId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.WISHLIST, wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PROMO_CODE, promoCode);
  }, [promoCode]);

  // Keep selectedAddressId valid if addresses change
  useEffect(() => {
    if (addresses.length === 0) {
      setSelectedAddressId(null);
      return;
    }
    if (
      !selectedAddressId ||
      !addresses.some((a) => a.id === selectedAddressId)
    ) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const detailedCart = useMemo(
    () => hydrateItems(cart, productMap),
    [cart, productMap],
  );
  const buyNowItems = useMemo(
    () => hydrateItems(buyNowItem ? [buyNowItem] : [], productMap),
    [buyNowItem, productMap],
  );

  const cartCount = useMemo(
    () => detailedCart.reduce((sum, item) => sum + item.quantity, 0),
    [detailedCart],
  );

  const cartSummary = useMemo(
    () => computeSummary(detailedCart, promoCode, promos),
    [detailedCart, promoCode, promos],
  );

  const buyNowSummary = useMemo(
    () => computeSummary(buyNowItems, "", promos),
    [buyNowItems, promos],
  );

  const addToCart = useCallback((product, options = {}) => {
    if (!product || product.stock <= 0)
      return { ok: false, reason: "Out of stock" };
    const size = options.size || product.sizes?.[0] || "M";
    const color = options.color || product.colors?.[0]?.name || "Default";
    const quantity = Math.max(1, Number(options.quantity) || 1);
    const key = makeVariantKey(product.id, size, color);

    setCart((prev) => {
      const existingIdx = prev.findIndex((item) => item.key === key);
      if (existingIdx !== -1) {
        const next = [...prev];
        const newQty = Math.min(
          product.stock,
          next[existingIdx].quantity + quantity,
        );
        next[existingIdx] = { ...next[existingIdx], quantity: newQty };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          size,
          color,
          quantity: Math.min(product.stock, quantity),
        },
      ];
    });
    return { ok: true, size, color, quantity };
  }, []);

  const startBuyNow = useCallback((product, options = {}) => {
    if (!product || product.stock <= 0)
      return { ok: false, reason: "Out of stock" };
    const size = options.size || product.sizes?.[0] || "M";
    const color = options.color || product.colors?.[0]?.name || "Default";
    const quantity = Math.min(
      Math.max(1, Number(options.quantity) || 1),
      Math.max(1, product.stock),
    );
    const entry = {
      key: makeVariantKey(product.id, size, color),
      productId: product.id,
      size,
      color,
      quantity,
    };
    setBuyNowItem(entry);
    writeStorage(STORAGE_KEYS.BUY_NOW, entry);
    return { ok: true, size, color, quantity };
  }, []);

  const updateCartQuantity = useCallback(
    (key, nextQuantity) => {
      setCart((prev) => {
        const target = prev.find((item) => item.key === key);
        if (!target) return prev;
        const product = productMap.get(target.productId);
        const maxStock = product ? product.stock : 99;
        if (nextQuantity <= 0) {
          return prev.filter((item) => item.key !== key);
        }
        const clamped = Math.min(
          Math.max(1, nextQuantity),
          Math.max(1, maxStock),
        );
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: clamped } : item,
        );
      });
    },
    [productMap],
  );

  const updateCartVariant = useCallback(
    (oldKey, updates) => {
      setCart((prev) => {
        const target = prev.find((item) => item.key === oldKey);
        if (!target) return prev;
        const product = productMap.get(target.productId);
        const maxStock = product ? product.stock : 99;
        const nextSize = updates.size ?? target.size;
        const nextColor = updates.color ?? target.color;
        const newKey = makeVariantKey(target.productId, nextSize, nextColor);

        if (newKey === oldKey) return prev;

        const duplicate = prev.find((item) => item.key === newKey);
        if (duplicate) {
          return prev
            .filter((item) => item.key !== oldKey)
            .map((item) =>
              item.key === newKey
                ? {
                    ...item,
                    quantity: Math.min(
                      maxStock,
                      item.quantity + target.quantity,
                    ),
                  }
                : item,
            );
        }

        return prev.map((item) =>
          item.key === oldKey
            ? { ...item, key: newKey, size: nextSize, color: nextColor }
            : item,
        );
      });
    },
    [productMap],
  );

  const removeFromCart = useCallback((key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode("");
  }, []);

  const applyPromoCode = useCallback(
    (code) => {
      const cleaned = (code || "").trim().toUpperCase();
      if (!cleaned) {
        setPromoCode("");
        return { ok: true, message: "Promo code cleared." };
      }
      const found = promos.find(
        (pr) => pr.active && pr.code.toUpperCase() === cleaned,
      );
      if (!found) {
        const activeCodes = promos
          .filter((p) => p.active)
          .map((p) => p.code)
          .slice(0, 3);
        const hint = activeCodes.length
          ? ` Try ${activeCodes.join(" or ")}.`
          : "";
        return { ok: false, message: `Invalid or inactive code.${hint}` };
      }
      setPromoCode(cleaned);
      return { ok: true, message: `Code ${cleaned} applied.` };
    },
    [promos],
  );

  const toggleWishlist = useCallback((productId) => {
    let added = false;
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        added = false;
        return prev.filter((id) => id !== productId);
      }
      added = true;
      return [...prev, productId];
    });
    return added;
  }, []);

  const isWishlisted = useCallback(
    (productId) => wishlist.includes(productId),
    [wishlist],
  );

  // Address Management
  const addAddress = useCallback((addressData) => {
    const newAddr = {
      ...addressData,
      id: generateId("addr"),
      isDefault: Boolean(addressData.isDefault),
    };
    setAddresses((prev) => {
      const base = newAddr.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [newAddr, ...base];
    });
    setSelectedAddressId(newAddr.id);
    return newAddr;
  }, []);

  const updateAddress = useCallback((id, updates) => {
    setAddresses((prev) =>
      prev.map((addr) => {
        if (addr.id === id) {
          return { ...addr, ...updates };
        }
        if (updates.isDefault) {
          return { ...addr, isDefault: false };
        }
        return addr;
      }),
    );
  }, []);

  const deleteAddress = useCallback((id) => {
    setAddresses((prev) => prev.filter((addr) => addr.id !== id));
  }, []);

  const selectAddress = useCallback((id) => {
    setSelectedAddressId(id);
  }, []);

  const selectedAddress = useMemo(
    () =>
      addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null,
    [addresses, selectedAddressId],
  );

  // Order Placement & History
  const placeOrder = useCallback(
    ({
      paymentMethod,
      upiId = "",
      addressOverride = null,
      isBuyNow = false,
    }) => {
      const deliveryAddress = addressOverride || selectedAddress;
      const itemsToOrder = isBuyNow ? buyNowItems : detailedCart;
      const summaryToUse = isBuyNow ? buyNowSummary : cartSummary;

      if (itemsToOrder.length === 0 || !deliveryAddress) {
        return null;
      }

      const orderId = generateOrderId();
      const snapshotItems = itemsToOrder.map((item) => ({
        productId: item.product.id,
        slug: item.product.slug,
        name: item.product.name,
        category: item.product.category,
        image: item.product.images[0],
        price: item.unitPrice,
        originalPrice: item.originalUnitPrice,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      }));

      const isUpi = paymentMethod === "UPI";

      const newOrder = {
        id: orderId,
        createdAt: new Date().toISOString(),
        items: snapshotItems,
        itemCount: snapshotItems.reduce((s, i) => s + i.quantity, 0),
        address: { ...deliveryAddress },
        pricing: {
          subtotal: summaryToUse.subtotal,
          mrpTotal: summaryToUse.mrpTotal,
          productSavings: summaryToUse.productSavings,
          promoCode: summaryToUse.promoApplied ? summaryToUse.promoCode : "",
          promoDiscount: summaryToUse.promoDiscount,
          shippingCharge: summaryToUse.shippingCharge,
          totalPayable: summaryToUse.totalPayable,
        },
        paymentMethod: isUpi ? "UPI" : "Cash on Delivery",
        paymentType: isUpi ? "UPI" : "COD",
        paymentStatus: isUpi ? "Paid" : "Paid on Delivery",
        upiId: isUpi ? upiId : "",
        orderStatus: "Delivered",
      };

      setOrders((prev) => [newOrder, ...prev]);

      const qtyByProduct = snapshotItems.reduce((acc, item) => {
        acc[item.productId] = (acc[item.productId] || 0) + item.quantity;
        return acc;
      }, {});
      setProducts((prev) =>
        prev.map((p) =>
          qtyByProduct[p.id]
            ? { ...p, stock: Math.max(0, p.stock - qtyByProduct[p.id]) }
            : p,
        ),
      );

      if (isBuyNow) {
        setBuyNowItem(null);
      } else {
        setCart([]);
        setPromoCode("");
      }
      return newOrder;
    },
    [detailedCart, cartSummary, buyNowItems, buyNowSummary, selectedAddress],
  );

  // Admin: Product Catalog Management
  const addProduct = useCallback((input) => {
    const id = generateId("kora");
    let created = null;
    setProducts((prev) => {
      const slug = ensureUniqueSlug(input.slug || input.name, prev);
      const price = Math.max(0, Number(input.price) || 0);
      const originalPrice = Math.max(
        price,
        Number(input.originalPrice) || price,
      );
      const images =
        Array.isArray(input.images) && input.images.filter(Boolean).length > 0
          ? input.images.filter(Boolean)
          : [
              "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&h=1125&q=85",
            ];

      created = {
        id,
        name: input.name.trim(),
        slug,
        category: input.category || "T-Shirts",
        gender: input.gender || "Unisex",
        shortDescription: (input.shortDescription || "").trim(),
        fullDescription: (
          input.fullDescription ||
          input.shortDescription ||
          ""
        ).trim(),
        price,
        originalPrice,
        images,
        sizes:
          Array.isArray(input.sizes) && input.sizes.length > 0
            ? input.sizes
            : ["M", "L"],
        colors:
          Array.isArray(input.colors) && input.colors.length > 0
            ? input.colors
            : [{ name: "Obsidian", hex: "#181816" }],
        stock: Math.max(0, Math.floor(Number(input.stock) || 0)),
        rating: Number(input.rating) || 4.8,
        reviewCount: Math.max(0, Math.floor(Number(input.reviewCount) || 0)),
        fabric: (input.fabric || "100% Organic Cotton").trim(),
        care: (
          input.care || "Machine wash cold gentle cycle. Dry flat."
        ).trim(),
        specs: {
          fit: input.specs?.fit || "Relaxed Tailored Fit",
          weight: input.specs?.weight || "220 GSM",
          origin: input.specs?.origin || "Crafted in Kolkata, India",
        },
        featured: Boolean(input.featured),
        newArrival:
          input.newArrival !== undefined ? Boolean(input.newArrival) : true,
        bestSeller: Boolean(input.bestSeller),
        keywords: Array.isArray(input.keywords) ? input.keywords : [],
      };
      return [created, ...prev];
    });
    return created;
  }, []);

  const updateProduct = useCallback((id, updates) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextName =
          updates.name !== undefined ? updates.name.trim() : p.name;
        const nextSlug =
          updates.slug !== undefined || updates.name !== undefined
            ? ensureUniqueSlug(updates.slug || nextName, prev, id)
            : p.slug;
        const nextPrice =
          updates.price !== undefined
            ? Math.max(0, Number(updates.price) || 0)
            : p.price;
        const rawOrig =
          updates.originalPrice !== undefined
            ? Number(updates.originalPrice)
            : p.originalPrice;
        const nextOrig = Math.max(
          nextPrice,
          Number.isFinite(rawOrig) ? rawOrig : nextPrice,
        );

        return {
          ...p,
          ...updates,
          name: nextName,
          slug: nextSlug,
          price: nextPrice,
          originalPrice: nextOrig,
          stock:
            updates.stock !== undefined
              ? Math.max(0, Math.floor(Number(updates.stock) || 0))
              : p.stock,
          specs: updates.specs ? { ...p.specs, ...updates.specs } : p.specs,
        };
      }),
    );
  }, []);

  const deleteProduct = useCallback((id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
    setWishlist((prev) => prev.filter((wid) => wid !== id));
  }, []);

  const duplicateProduct = useCallback((id) => {
    let clone = null;
    setProducts((prev) => {
      const source = prev.find((p) => p.id === id);
      if (!source) return prev;
      clone = {
        ...source,
        id: generateId("kora"),
        name: `${source.name} (Copy)`,
        slug: ensureUniqueSlug(`${source.slug}-copy`, prev),
        featured: false,
        bestSeller: false,
        newArrival: true,
        reviewCount: 0,
      };
      return [clone, ...prev];
    });
    return clone;
  }, []);

  const bulkUpdateProducts = useCallback((ids, updates) => {
    const idSet = new Set(ids);
    setProducts((prev) =>
      prev.map((p) => (idSet.has(p.id) ? { ...p, ...updates } : p)),
    );
  }, []);

  const bulkDeleteProducts = useCallback((ids) => {
    const idSet = new Set(ids);
    setProducts((prev) => prev.filter((p) => !idSet.has(p.id)));
    setCart((prev) => prev.filter((item) => !idSet.has(item.productId)));
    setWishlist((prev) => prev.filter((wid) => !idSet.has(wid)));
  }, []);

  const resetProductsToDefault = useCallback(() => {
    setProducts(PRODUCTS);
  }, []);

  // Admin: Order Management
  const updateOrderStatus = useCallback((orderId, updates) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...updates } : o)),
    );
  }, []);

  const createSampleOrder = useCallback(() => {
    const first = products[0];
    const second = products[1] || products[0];
    if (!first) return null;
    const addr = selectedAddress || DEFAULT_ADDRESSES[0];
    const items = [
      {
        productId: first.id,
        slug: first.slug,
        name: first.name,
        category: first.category,
        image: first.images[0],
        price: first.price,
        originalPrice: first.originalPrice || first.price,
        size: first.sizes[0] || "M",
        color: first.colors[0]?.name || "Default",
        quantity: 1,
        lineTotal: first.price,
      },
      ...(second && second.id !== first.id
        ? [
            {
              productId: second.id,
              slug: second.slug,
              name: second.name,
              category: second.category,
              image: second.images[0],
              price: second.price,
              originalPrice: second.originalPrice || second.price,
              size: second.sizes[0] || "L",
              color: second.colors[0]?.name || "Default",
              quantity: 1,
              lineTotal: second.price,
            },
          ]
        : []),
    ];
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    const shippingCharge = subtotal >= 2499 ? 0 : 149;
    const sampleOrder = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      items,
      itemCount: items.reduce((s, i) => s + i.quantity, 0),
      address: { ...addr },
      pricing: {
        subtotal,
        mrpTotal: subtotal,
        productSavings: 0,
        promoCode: "",
        promoDiscount: 0,
        shippingCharge,
        totalPayable: subtotal + shippingCharge,
      },
      paymentMethod: "UPI",
      paymentType: "UPI",
      paymentStatus: "Paid",
      upiId: "kora.atelier@okaxis",
      orderStatus: "Processing",
    };
    setOrders((prev) => [sampleOrder, ...prev]);
    return sampleOrder;
  }, [products, selectedAddress]);

  // Admin: Promo Code Management
  const addPromo = useCallback((input) => {
    const code = (input.code || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!code) return { ok: false, message: "Promo code cannot be empty." };
    let added = null;
    let duplicate = false;
    setPromos((prev) => {
      if (prev.some((p) => p.code.toUpperCase() === code)) {
        duplicate = true;
        return prev;
      }
      const value = Math.max(1, Number(input.value) || 0);
      const minSubtotal = Math.max(0, Number(input.minSubtotal) || 0);
      const type = input.type === "flat" ? "flat" : "percent";
      added = {
        id: generateId("promo"),
        code,
        type,
        value: type === "percent" ? Math.min(90, value) : value,
        minSubtotal,
        active: true,
        description:
          (input.description || "").trim() ||
          `${type === "percent" ? `${Math.min(90, value)}% off` : `Flat ₹${value} off`} on orders ₹${minSubtotal.toLocaleString("en-IN")}+`,
      };
      return [added, ...prev];
    });
    if (duplicate)
      return { ok: false, message: `Code ${code} already exists.` };
    return { ok: true, promo: added };
  }, []);

  const togglePromoActive = useCallback((id) => {
    setPromos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    );
  }, []);

  const deletePromo = useCallback((id) => {
    setPromos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const getOrderById = useCallback(
    (orderId) => orders.find((o) => o.id === orderId) || null,
    [orders],
  );

  const updateProfile = useCallback((updates) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  const value = {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    bulkUpdateProducts,
    bulkDeleteProducts,
    resetProductsToDefault,
    promos,
    addPromo,
    togglePromoActive,
    deletePromo,
    cart: detailedCart,
    cartCount,
    cartSummary,
    buyNowItems,
    buyNowSummary,
    startBuyNow,
    addToCart,
    updateCartQuantity,
    updateCartVariant,
    removeFromCart,
    clearCart,
    applyPromoCode,
    wishlist,
    toggleWishlist,
    isWishlisted,
    addresses,
    selectedAddressId,
    selectedAddress,
    addAddress,
    updateAddress,
    deleteAddress,
    selectAddress,
    orders,
    placeOrder,
    updateOrderStatus,
    createSampleOrder,
    getOrderById,
    profile,
    updateProfile,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
