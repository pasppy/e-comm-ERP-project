import React from 'react';
import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({
  quantity,
  onChange,
  min = 1,
  max = 99,
  compact = false,
}) {
  const heightCls = compact ? 'h-9' : 'h-11';
  const btnWidth = compact ? 'w-9' : 'w-11';

  return (
    <div
      className={`inline-flex items-center border border-line bg-surface ${heightCls}`}
      role="group"
      aria-label="Quantity selector"
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className={`${btnWidth} h-full flex items-center justify-center text-ink hover:bg-subtle disabled:opacity-35 disabled:pointer-events-none transition-colors`}
      >
        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className="w-10 text-center text-sm font-medium tabular-nums select-none"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className={`${btnWidth} h-full flex items-center justify-center text-ink hover:bg-subtle disabled:opacity-35 disabled:pointer-events-none transition-colors`}
      >
        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
