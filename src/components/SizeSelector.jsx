import React from 'react';

export default function SizeSelector({
  sizes = [],
  selectedSize,
  onSelect,
  error = '',
  disabled = false,
}) {
  if (!sizes.length) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-editorial font-medium text-ink">
          Size{selectedSize ? `: ${selectedSize}` : ''}
        </span>
        <span className="text-xs text-ink-muted">Standard Indian / EU Fit</span>
      </div>

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select size">
        {sizes.map((size) => {
          const active = selectedSize === size;
          return (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onSelect(size)}
              className={`min-w-[48px] h-11 px-3.5 text-xs font-medium border tabular-nums transition-colors disabled:opacity-45 ${
                active
                  ? 'bg-ink text-canvas border-ink'
                  : 'bg-surface text-ink border-line hover:border-ink-strong'
              }`}
            >
              {size}
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-xs text-status-error font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
