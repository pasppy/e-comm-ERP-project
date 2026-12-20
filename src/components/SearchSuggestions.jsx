import React from 'react';
import { ArrowRight } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function SearchSuggestions({
  query,
  suggestions,
  onSelectProduct,
  onViewAll,
  visible,
}) {
  if (!visible || !query.trim()) return null;

  return (
    <div
      role="listbox"
      aria-label="Product search suggestions"
      className="absolute left-0 right-0 top-full mt-1.5 bg-surface border border-line-strong shadow-[0_16px_40px_rgba(18,18,16,0.12)] z-50 max-h-[70vh] overflow-y-auto"
    >
      {suggestions.length === 0 ? (
        <div className="px-4 py-5 text-sm text-ink-secondary">
          No garments match <span className="font-medium text-ink">"{query.trim()}"</span>.
          Press Enter to browse full catalog filters.
        </div>
      ) : (
        <>
          <div className="px-4 py-2 border-b border-line bg-subtle/60 flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-editorial text-ink-secondary font-medium">
              Suggestions ({suggestions.length})
            </span>
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-medium text-ink hover:text-accent inline-flex items-center gap-1 transition-colors"
            >
              View all results
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
          <ul className="divide-y divide-line">
            {suggestions.slice(0, 6).map((product) => (
              <li key={product.id}>
                <button
                  type="button"
                  onClick={() => onSelectProduct(product.slug)}
                  className="w-full text-left px-4 py-2.5 flex items-center gap-3.5 hover:bg-subtle/70 transition-colors"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    width={44}
                    height={55}
                    className="w-11 h-14 object-cover bg-subtle shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{product.name}</p>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      {product.category} · {product.gender}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="text-sm font-medium text-ink">
                      {formatINR(product.price)}
                    </span>
                    {product.originalPrice > product.price && (
                      <span className="block text-[11px] text-ink-muted line-through">
                        {formatINR(product.originalPrice)}
                      </span>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onViewAll}
            className="w-full px-4 py-3 text-xs font-medium uppercase tracking-editorial text-center bg-ink text-canvas hover:bg-ink/90 transition-colors"
          >
            Search all for "{query.trim()}"
          </button>
        </>
      )}
    </div>
  );
}
