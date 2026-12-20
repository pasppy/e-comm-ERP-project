import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR, getDiscountPercent } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { cart, addToCart, toggleWishlist, isWishlisted } = useStore();
  const { showToast } = useToast();
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || '');
  const [lastSelectedSize, setLastSelectedSize] = useState('');
  const [showQuickSizes, setShowQuickSizes] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;
  const activeColor = selectedColor || product.colors?.[0]?.name || 'Default';

  const isComboInCart = (size) =>
    cart.some(
      (item) =>
        item.productId === product.id &&
        item.color === activeColor &&
        item.size === size
    );

  const inCartSizesForColor = cart
    .filter((item) => item.productId === product.id && item.color === activeColor)
    .map((item) => item.size);

  const hasCurrentComboInCart = lastSelectedSize
    ? isComboInCart(lastSelectedSize)
    : inCartSizesForColor.length > 0;

  const displayedAddedSize =
    lastSelectedSize && isComboInCart(lastSelectedSize)
      ? lastSelectedSize
      : inCartSizesForColor[0] || '';

  const handleQuickAddSize = (size) => {
    setLastSelectedSize(size);
    if (isComboInCart(size)) {
      setShowQuickSizes(false);
      return;
    }
    const res = addToCart(product, {
      size,
      color: activeColor,
      quantity: 1,
    });
    if (res.ok) {
      showToast({
        title: `Added ${product.name}`,
        description: `Size ${size} · ${res.color} added to your bag.`,
        variant: 'success',
      });
      setShowQuickSizes(false);
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product.id);
    showToast({
      title: added ? 'Saved to Wishlist' : 'Removed from Wishlist',
      description: product.name,
      variant: 'info',
    });
  };

  return (
    <article className="group min-w-0 flex flex-col bg-surface border border-line hover:border-line-strong transition-colors">
      {/* Image Container */}
      <div className="relative aspect-[4/5] bg-subtle overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            width={900}
            height={1125}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-left Status Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
          {outOfStock ? (
            <span className="bg-ink text-canvas text-[10px] uppercase tracking-editorial px-2 py-1 font-medium">
              Out of Stock
            </span>
          ) : (
            <>
              {discount > 0 && (
                <span className="bg-accent text-canvas text-[10px] uppercase tracking-editorial px-2 py-1 font-medium tabular-nums">
                  -{discount}%
                </span>
              )}
              {product.newArrival && (
                <span className="bg-surface/95 text-ink border border-line text-[10px] uppercase tracking-editorial px-2 py-1 font-medium">
                  New
                </span>
              )}
            </>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wishlisted}
          className="absolute top-2.5 right-2.5 w-9 h-9 bg-surface/90 border border-line flex items-center justify-center text-ink hover:border-ink-strong transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${wishlisted ? 'fill-accent text-accent' : ''}`}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </button>

        {/* Quick Add Size Picker Overlay */}
        {!outOfStock && showQuickSizes && (
          <div className="absolute inset-x-2.5 bottom-2.5 bg-surface/95 backdrop-blur-xs border border-line-strong p-2.5 z-10">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase tracking-editorial font-medium text-ink-secondary">
                Select Size ({activeColor})
              </span>
              <button
                type="button"
                onClick={() => setShowQuickSizes(false)}
                className="text-[11px] text-ink-muted hover:text-ink"
              >
                Close
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {product.sizes.map((size) => {
                const alreadyAdded = isComboInCart(size);
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={alreadyAdded}
                    title={alreadyAdded ? `Size ${size} (${activeColor}) is in your bag` : `Add size ${size}`}
                    onClick={() => handleQuickAddSize(size)}
                    className={`min-w-[36px] h-8 px-2 text-xs font-medium border transition-colors tabular-nums inline-flex items-center justify-center gap-1 ${
                      alreadyAdded
                        ? 'bg-subtle border-ink-strong text-ink cursor-default'
                        : 'border-line hover:border-ink-strong hover:bg-ink hover:text-canvas'
                    }`}
                  >
                    {alreadyAdded && <Check className="w-3 h-3" aria-hidden="true" />}
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Product Metadata */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-editorial text-ink-muted">
            <span>{product.category}</span>
            <span>{product.gender}</span>
          </div>

          <h3 className="mt-1 text-sm sm:text-[15px] font-medium text-ink leading-snug">
            <Link
              to={`/product/${product.slug}`}
              className="hover:underline underline-editorial"
            >
              {product.name}
            </Link>
          </h3>

          {/* Price + Discount */}
          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
            <span className="text-sm font-semibold text-ink">
              {formatINR(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-xs text-ink-muted line-through">
                  {formatINR(product.originalPrice)}
                </span>
                <span className="text-[11px] font-medium text-accent">
                  ({discount}% off)
                </span>
              </>
            )}
          </div>
        </div>

        {/* Color Swatches + Quick Add Action */}
        <div className="pt-2 border-t border-line/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" role="group" aria-label="Available colors">
            {product.colors.map((color) => {
              const active = selectedColor === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColor(color.name)}
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  aria-pressed={active}
                  className={`w-4 h-4 rounded-full border transition-transform ${
                    active
                      ? 'border-ink-strong ring-1 ring-ink-strong ring-offset-1 scale-110'
                      : 'border-ink/25 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => setShowQuickSizes((v) => !v)}
            title={
              hasCurrentComboInCart
                ? `In Bag (${displayedAddedSize}) — Click to add another size`
                : 'Quick Add'
            }
            className={`text-[11px] font-medium uppercase tracking-editorial inline-flex items-center gap-1.5 px-3 py-1.5 border transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:pointer-events-none ${
              hasCurrentComboInCart
                ? 'border-ink bg-ink text-canvas hover:bg-ink/88'
                : 'border-line-strong bg-surface text-ink hover:bg-ink hover:text-canvas'
            }`}
          >
            {outOfStock ? (
              'Sold Out'
            ) : hasCurrentComboInCart ? (
              <>
                <Check className="w-3 h-3" aria-hidden="true" />
                In Bag
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Quick Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
