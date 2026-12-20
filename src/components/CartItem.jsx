import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import QuantitySelector from './QuantitySelector';

export default function CartItem({
  item,
  onUpdateQuantity,
  onUpdateVariant,
  onRemove,
}) {
  const { product, size, color, quantity, unitPrice, originalUnitPrice, lineTotal, key } = item;

  return (
    <article className="py-5 border-b border-line flex flex-col sm:flex-row gap-4 sm:gap-6">
      <Link
        to={`/product/${product.slug}`}
        className="w-24 sm:w-28 aspect-[4/5] bg-subtle border border-line shrink-0 overflow-hidden"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          width={220}
          height={275}
          className="w-full h-full object-cover object-center"
        />
      </Link>

      <div className="flex-1 flex flex-col justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-editorial text-ink-muted">
              {product.category} · {product.gender}
            </p>
            <h3 className="text-base font-medium text-ink mt-0.5">
              <Link to={`/product/${product.slug}`} className="hover:underline underline-editorial">
                {product.name}
              </Link>
            </h3>
            <div className="mt-1 flex items-baseline gap-2 tabular-nums text-sm">
              <span className="font-medium text-ink">{formatINR(unitPrice)}</span>
              {originalUnitPrice > unitPrice && (
                <span className="text-xs text-ink-muted line-through">
                  {formatINR(originalUnitPrice)}
                </span>
              )}
              <span className="text-xs text-ink-muted">each</span>
            </div>
          </div>

          <div className="sm:text-right tabular-nums">
            <p className="text-base font-semibold text-ink">{formatINR(lineTotal)}</p>
            <p className="text-[11px] text-ink-muted">Item subtotal</p>
          </div>
        </div>

        {/* Variant controls + Quantity + Remove */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            {/* Size Switcher */}
            {product.sizes?.length > 0 && (
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor={`size-${key}`}
                  className="text-[11px] uppercase tracking-editorial text-ink-muted"
                >
                  Size
                </label>
                <select
                  id={`size-${key}`}
                  value={size}
                  onChange={(e) => onUpdateVariant(key, { size: e.target.value })}
                  className="h-9 px-2 bg-surface border border-line text-xs font-medium text-ink focus:border-ink-strong focus:outline-none"
                >
                  {product.sizes.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Color Switcher */}
            {product.colors?.length > 0 && (
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor={`color-${key}`}
                  className="text-[11px] uppercase tracking-editorial text-ink-muted"
                >
                  Color
                </label>
                <select
                  id={`color-${key}`}
                  value={color}
                  onChange={(e) => onUpdateVariant(key, { color: e.target.value })}
                  className="h-9 px-2 bg-surface border border-line text-xs font-medium text-ink focus:border-ink-strong focus:outline-none"
                >
                  {product.colors.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <QuantitySelector
              compact
              quantity={quantity}
              min={1}
              max={Math.max(1, product.stock)}
              onChange={(nextQty) => onUpdateQuantity(key, nextQty)}
            />
          </div>

          <button
            type="button"
            onClick={() => onRemove(key, product.name)}
            className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-status-error transition-colors py-1"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}
