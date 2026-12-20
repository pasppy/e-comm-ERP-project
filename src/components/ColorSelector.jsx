import React from 'react';

export default function ColorSelector({ colors = [], selectedColor, onSelect }) {
  if (!colors.length) return null;

  return (
    <div className="space-y-2.5">
      <span className="block text-xs uppercase tracking-editorial font-medium text-ink">
        Color: <span className="font-normal text-ink-secondary">{selectedColor}</span>
      </span>

      <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Select color">
        {colors.map((color) => {
          const active = selectedColor === color.name;
          return (
            <button
              key={color.name}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={color.name}
              onClick={() => onSelect(color.name)}
              className={`inline-flex items-center gap-2 px-3 py-2 border text-xs transition-colors ${
                active
                  ? 'border-ink-strong bg-subtle font-medium text-ink'
                  : 'border-line bg-surface text-ink-secondary hover:border-ink/60'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: color.hex }}
              />
              <span>{color.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
