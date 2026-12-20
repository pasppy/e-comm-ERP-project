import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Check,
  Heart,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { useToast } from "../context/ToastContext";
import { categoryToSlug } from "../data/categories";
import { formatINR, getDiscountPercent } from "../utils/formatters";
import ProductGallery from "../components/ProductGallery";
import ColorSelector from "../components/ColorSelector";
import SizeSelector from "../components/SizeSelector";
import QuantitySelector from "../components/QuantitySelector";
import ProductGrid from "../components/ProductGrid";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    products,
    cart,
    addToCart,
    updateCartQuantity,
    startBuyNow,
    toggleWishlist,
    isWishlisted,
  } = useStore();
  const { showToast } = useToast();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) || null,
    [products, slug],
  );

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [sizeError, setSizeError] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [deliveryResult, setDeliveryResult] = useState(null);

  useEffect(() => {
    if (product) {
      setSelectedSize("");
      setSelectedColor(product.colors?.[0]?.name || "");
      setSizeError("");
      setDeliveryResult(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) => p.id !== product.id && p.category === product.category,
    );
    const sameGender = products.filter(
      (p) =>
        p.id !== product.id &&
        p.category !== product.category &&
        p.gender === product.gender,
    );
    return [...sameCategory, ...sameGender].slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl text-ink">Garment Not Found</h1>
        <p className="mt-3 text-sm text-ink-secondary">
          The piece you are looking for may have been moved or is no longer
          listed.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block px-7 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;
  const wishlisted = isWishlisted(product.id);
  const effectiveColor =
    selectedColor || product.colors?.[0]?.name || "Default";
  const effectiveSize =
    selectedSize || (product.sizes.length === 0 ? "ONE" : "");

  const cartItem = useMemo(() => {
    if (!effectiveSize) return null;
    return (
      cart.find(
        (item) =>
          item.productId === product.id &&
          item.size === effectiveSize &&
          item.color === effectiveColor,
      ) || null
    );
  }, [cart, product.id, effectiveSize, effectiveColor]);

  const isAlreadyAdded = Boolean(cartItem);

  const validateSize = () => {
    if (outOfStock) return false;
    if (product.sizes.length > 0 && !selectedSize) {
      setSizeError("Please choose a size before continuing.");
      return false;
    }
    setSizeError("");
    return true;
  };

  const handleAddToCart = () => {
    if (isAlreadyAdded || !validateSize()) return;
    const res = addToCart(product, {
      size: selectedSize || "ONE",
      color: effectiveColor,
      quantity: 1,
    });
    if (res && res.ok) {
      showToast({
        title: `Added ${product.name}`,
        description: `Size ${res.size} · ${res.color}`,
        variant: "success",
      });
    }
  };

  const handleBuyNow = () => {
    if (!validateSize()) return;
    const res = startBuyNow(product, {
      size: selectedSize || "ONE",
      color: effectiveColor,
      quantity: cartItem ? cartItem.quantity : 1,
    });
    if (res && res.ok) {
      navigate("/checkout?mode=buy-now");
    }
  };

  const handleCheckPin = (e) => {
    e.preventDefault();
    const cleaned = pinCode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setDeliveryResult({
        ok: false,
        message: "Enter a valid 6-digit Indian PIN code.",
      });
      return;
    }
    const metroPrefixes = ["11", "40", "56", "60", "50", "70", "41"];
    const isMetro = metroPrefixes.some((p) => cleaned.startsWith(p));
    setDeliveryResult({
      ok: true,
      message: isMetro
        ? `Express studio dispatch to ${cleaned}: Estimated delivery in 2–3 business days.`
        : `Standard courier dispatch to ${cleaned}: Estimated delivery in 4–6 business days.`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="text-xs text-ink-muted mb-8 flex flex-wrap items-center gap-2"
      >
        <Link to="/" className="hover:text-ink">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/shop" className="hover:text-ink">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/category/${categoryToSlug(product.category)}`}
          className="hover:text-ink"
        >
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        {/* Right: Product Information & Interactions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="pb-5 border-b border-line">
            <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-editorial text-ink-muted">
              <span>
                {product.gender} · {product.category}
              </span>
              <div className="inline-flex items-center gap-1 text-ink tabular-nums">
                <Star
                  className="w-3.5 h-3.5 fill-ink text-ink"
                  aria-hidden="true"
                />
                <span className="font-semibold">{product.rating}</span>
                <span className="text-ink-muted">
                  ({product.reviewCount} reviews)
                </span>
              </div>
            </div>

            <h1 className="mt-2 font-display text-3xl sm:text-4xl leading-tight text-ink">
              {product.name}
            </h1>

            <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Pricing */}
            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-ink">
                {formatINR(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-base text-ink-muted line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="px-2 py-0.5 bg-accent-soft text-accent text-xs font-medium uppercase tracking-editorial">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Inclusive of all taxes
            </p>
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2 text-xs font-medium">
            {outOfStock ? (
              <span className="inline-flex items-center gap-1.5 text-status-error">
                Currently Out of Stock
              </span>
            ) : product.stock <= 5 ? (
              <span className="inline-flex items-center gap-1.5 text-accent">
                Low Stock — Only {product.stock} left in studio inventory
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-status-success">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                In Stock &amp; Ready to Dispatch ({product.stock} available)
              </span>
            )}
          </div>

          {/* Color Selector */}
          <ColorSelector
            colors={product.colors}
            selectedColor={selectedColor}
            onSelect={setSelectedColor}
          />

          {/* Size Selector */}
          <SizeSelector
            sizes={product.sizes}
            selectedSize={selectedSize}
            onSelect={(sz) => {
              setSelectedSize(sz);
              setSizeError("");
            }}
            error={sizeError}
            disabled={outOfStock}
          />

          {/* Quantity (shown only once added) + Primary CTAs */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              {isAlreadyAdded && cartItem && (
                <div>
                  <span className="sr-only">Quantity</span>
                  <QuantitySelector
                    quantity={cartItem.quantity}
                    onChange={(nextQty) =>
                      updateCartQuantity(cartItem.key, nextQty)
                    }
                    min={1}
                    max={Math.max(1, product.stock)}
                  />
                </div>
              )}

              <button
                type="button"
                disabled={outOfStock || isAlreadyAdded}
                onClick={handleAddToCart}
                className={`flex-1 h-11 px-6 text-xs uppercase tracking-editorial font-medium inline-flex items-center justify-center gap-2 transition-colors ${
                  isAlreadyAdded
                    ? "bg-subtle text-ink border border-ink-strong cursor-default"
                    : "bg-ink text-canvas hover:bg-ink/88 disabled:opacity-45 disabled:pointer-events-none"
                }`}
              >
                {outOfStock ? (
                  <>
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    Out of Stock
                  </>
                ) : isAlreadyAdded ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    In Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    Add to Bag
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product.id);
                  showToast({
                    title: added
                      ? "Saved to Wishlist"
                      : "Removed from Wishlist",
                    description: product.name,
                    variant: "info",
                  });
                }}
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Save to wishlist"
                }
                aria-pressed={wishlisted}
                className="w-11 h-11 border border-line bg-surface flex items-center justify-center text-ink hover:border-ink-strong transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${wishlisted ? "fill-accent text-accent" : ""}`}
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="w-full h-11 border border-line-strong bg-surface text-ink text-xs uppercase tracking-editorial font-medium hover:bg-subtle disabled:opacity-45 disabled:pointer-events-none transition-colors"
            >
              Buy Now
            </button>
          </div>

          {/* Delivery PIN Check */}
          <div className="p-4 bg-subtle/60 border border-line space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-ink uppercase tracking-editorial">
              <Truck
                className="w-4 h-4 text-ink-secondary"
                aria-hidden="true"
              />
              <span>Estimated Delivery Check</span>
            </div>
            <form onSubmit={handleCheckPin} className="flex gap-2">
              <label htmlFor="pin-check" className="sr-only">
                Enter 6-digit PIN code
              </label>
              <input
                id="pin-check"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit PIN (e.g. 560038)"
                className="flex-1 h-10 px-3 bg-surface border border-line text-sm tabular-nums focus:border-ink-strong focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 h-10 border border-line-strong bg-surface text-xs uppercase tracking-editorial font-medium hover:bg-ink hover:text-canvas transition-colors"
              >
                Check
              </button>
            </form>
            {deliveryResult ? (
              <p
                className={`text-xs ${
                  deliveryResult.ok
                    ? "text-status-success"
                    : "text-status-error"
                }`}
              >
                {deliveryResult.message}
              </p>
            ) : (
              <p className="text-xs text-ink-secondary">
                Free shipping on orders above ₹2,499 · Cash on Delivery &amp;
                UPI accepted.
              </p>
            )}
          </div>

          {/* Editorial Description */}
          <div className="pt-2">
            <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink">
              Design Notes
            </h2>
            <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
              {product.fullDescription}
            </p>
          </div>

          {/* Native Disclosures for Specs, Fabric/Care, Shipping */}
          <section
            aria-label="Product specifications and care"
            className="border-t border-line divide-y divide-line"
          >
            <details open className="group py-3.5">
              <summary className="flex items-center justify-between cursor-pointer text-xs uppercase tracking-editorial font-semibold text-ink list-none">
                <span>Specifications &amp; Fit</span>
                <span
                  aria-hidden="true"
                  className="text-base font-normal group-open:rotate-45 transition-transform"
                >
                  +
                </span>
              </summary>
              <dl className="mt-3 space-y-1.5 text-sm text-ink-secondary">
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Silhouette</dt>
                  <dd className="text-ink text-right">{product.specs?.fit}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Fabric Weight</dt>
                  <dd className="text-ink text-right">
                    {product.specs?.weight}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Origin</dt>
                  <dd className="text-ink text-right">
                    {product.specs?.origin}
                  </dd>
                </div>
              </dl>
            </details>

            <details className="group py-3.5">
              <summary className="flex items-center justify-between cursor-pointer text-xs uppercase tracking-editorial font-semibold text-ink list-none">
                <span>Fabric &amp; Care Instructions</span>
                <span
                  aria-hidden="true"
                  className="text-base font-normal group-open:rotate-45 transition-transform"
                >
                  +
                </span>
              </summary>
              <div className="mt-3 space-y-2 text-sm text-ink-secondary">
                <p>
                  <span className="font-medium text-ink">Composition:</span>{" "}
                  {product.fabric}
                </p>
                <p>
                  <span className="font-medium text-ink">Care:</span>{" "}
                  {product.care}
                </p>
              </div>
            </details>

            <details className="group py-3.5">
              <summary className="flex items-center justify-between cursor-pointer text-xs uppercase tracking-editorial font-semibold text-ink list-none">
                <span>Shipping &amp; Returns</span>
                <span
                  aria-hidden="true"
                  className="text-base font-normal group-open:rotate-45 transition-transform"
                >
                  +
                </span>
              </summary>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                <li className="flex items-start gap-2">
                  <Truck
                    className="w-4 h-4 mt-0.5 shrink-0 text-ink"
                    aria-hidden="true"
                  />
                  <span>
                    Dispatched within 24 hours. Complimentary delivery above
                    ₹2,499 (₹149 otherwise).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <RefreshCw
                    className="w-4 h-4 mt-0.5 shrink-0 text-ink"
                    aria-hidden="true"
                  />
                  <span>
                    Easy 15-day size exchange or return with original garment
                    tags intact.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck
                    className="w-4 h-4 mt-0.5 shrink-0 text-ink"
                    aria-hidden="true"
                  />
                  <span>
                    100% quality-checked at our Kolkata studio prior to
                    dispatch.
                  </span>
                </li>
              </ul>
            </details>
          </section>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section
          aria-labelledby="related-heading"
          className="mt-20 pt-12 border-t border-line"
        >
          <div className="flex items-end justify-between pb-6">
            <div>
              <h2
                id="related-heading"
                className="font-display text-2xl sm:text-3xl text-ink"
              >
                You May Also Consider
              </h2>
              <p className="text-sm text-ink-secondary mt-1">
                Complementary silhouettes from the current collection.
              </p>
            </div>
            <Link
              to="/shop"
              className="text-xs uppercase tracking-editorial font-medium underline underline-editorial hover:text-accent"
            >
              View All
            </Link>
          </div>
          <ProductGrid products={relatedProducts} columns={4} />
        </section>
      )}
    </div>
  );
}
