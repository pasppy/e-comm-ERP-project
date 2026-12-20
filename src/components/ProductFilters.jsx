import React from 'react';
import { X } from 'lucide-react';
import { PRICE_RANGES } from '../utils/catalogFilter';

export default function ProductFilters({
  availableValues,
  filters,
  onChange,
  onClearAll,
  hideCategoryFilter = false,
}) {
  const toggleArrayFilter = (field, value) => {
    const current = filters[field] || [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange({ ...filters, [field]: next });
  };

  const hasActive =
    (!hideCategoryFilter && filters.categories.length > 0) ||
    filters.genders.length > 0 ||
    filters.priceRangeId !== 'all' ||
    filters.sizes.length > 0 ||
    filters.colors.length > 0 ||
    filters.availability !== 'all';

  return (
    <aside aria-label="Product filters" className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink">
          Refine Selection
        </h2>
        {hasActive && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs text-accent hover:underline underline-editorial inline-flex items-center gap-1"
          >
            <X className="w-3 h-3" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      {/* Gender */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs uppercase tracking-editorial font-medium text-ink-secondary">
          Gender
        </legend>
        <div className="flex flex-wrap gap-2">
          {availableValues.genders.map((g) => {
            const active = filters.genders.includes(g);
            return (
              <button
                key={g}
                type="button"
                onClick={() => toggleArrayFilter('genders', g)}
                aria-pressed={active}
                className={`px-3 py-1.5 text-xs border transition-colors ${
                  active
                    ? 'bg-ink text-canvas border-ink'
                    : 'bg-surface text-ink border-line hover:border-ink-strong'
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Category */}
      {!hideCategoryFilter && (
        <fieldset className="space-y-2.5 pt-4 border-t border-line">
          <legend className="text-xs uppercase tracking-editorial font-medium text-ink-secondary">
            Category
          </legend>
          <div className="space-y-1.5">
            {availableValues.categories.map((cat) => {
              const checked = filters.categories.includes(cat);
              return (
                <label
                  key={cat}
                  className="flex items-center gap-2.5 py-0.5 text-sm text-ink cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleArrayFilter('categories', cat)}
                    className="w-4 h-4 accent-ink border-line"
                  />
                  <span>{cat}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Price Range */}
      <fieldset className="space-y-2.5 pt-4 border-t border-line">
        <legend className="text-xs uppercase tracking-editorial font-medium text-ink-secondary">
          Price Range
        </legend>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const checked = filters.priceRangeId === range.id;
            return (
              <label
                key={range.id}
                className="flex items-center gap-2.5 py-0.5 text-sm text-ink cursor-pointer select-none"
              >
                <input
                  type="radio"
                  name="priceRange"
                  checked={checked}
                  onChange={() => onChange({ ...filters, priceRangeId: range.id })}
                  className="w-4 h-4 accent-ink"
                />
                <span className="tabular-nums">{range.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Size */}
      <fieldset className="space-y-2.5 pt-4 border-t border-line">
        <legend className="text-xs uppercase tracking-editorial font-medium text-ink-secondary">
          Size
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {availableValues.sizes.map((size) => {
            const active = filters.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => toggleArrayFilter('sizes', size)}
                aria-pressed={active}
                className={`min-w-[40px] h-9 px-2.5 text-xs font-medium border tabular-nums transition-colors ${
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
      </fieldset>

      {/* Color */}
      <fieldset className="space-y-2.5 pt-4 border-t border-line">
        <legend className="text-xs uppercase tracking-editorial font-medium text-ink-secondary">
          Color
        </legend>
        <div className="flex flex-wrap gap-2">
          {availableValues.colors.map((color) => {
            const active = filters.colors.includes(color.name);
            return (
              <button
                key={color.name}
                type="button"
                onClick={() => toggleArrayFilter('colors', color.name)}
                aria-pressed={active}
                title={color.name}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border transition-colors ${
                  active
                    ? 'bg-ink text-canvas border-ink'
                    : 'bg-surface text-ink border-line hover:border-ink-strong'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: color.hex }}
                />
                <span>{color.name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Availability */}
      <fieldset className="space-y-2.5 pt-4 border-t border-line">
        <legend className="text-xs uppercase tracking-editorial font-medium text-ink-secondary">
          Availability
        </legend>
        <div className="space-y-1.5">
          {[
            { id: 'all', label: 'All Items' },
            { id: 'in-stock', label: 'In Stock Only' },
            { id: 'on-sale', label: 'On Sale / Discounted' },
          ].map((opt) => (
            <label
              key={opt.id}
              className="flex items-center gap-2.5 py-0.5 text-sm text-ink cursor-pointer select-none"
            >
              <input
                type="radio"
                name="availability"
                checked={filters.availability === opt.id}
                onChange={() => onChange({ ...filters, availability: opt.id })}
                className="w-4 h-4 accent-ink"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}
