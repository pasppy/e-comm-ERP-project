import React from 'react';
import { X } from 'lucide-react';
import { PRICE_RANGES } from '../utils/catalogFilter';

export default function ActiveFilterTags({
  filters,
  onChange,
  onClearAll,
  onClearQuery,
  hideCategoryFilter = false,
}) {
  const tags = [];

  if (filters.query) {
    tags.push({
      key: 'query',
      label: `Search: "${filters.query}"`,
      onRemove: onClearQuery,
    });
  }

  filters.genders.forEach((g) => {
    tags.push({
      key: `gender-${g}`,
      label: `Gender: ${g}`,
      onRemove: () =>
        onChange({ ...filters, genders: filters.genders.filter((x) => x !== g) }),
    });
  });

  if (!hideCategoryFilter) {
    filters.categories.forEach((c) => {
      tags.push({
        key: `cat-${c}`,
        label: c,
        onRemove: () =>
          onChange({
            ...filters,
            categories: filters.categories.filter((x) => x !== c),
          }),
      });
    });
  }

  if (filters.priceRangeId && filters.priceRangeId !== 'all') {
    const found = PRICE_RANGES.find((r) => r.id === filters.priceRangeId);
    if (found) {
      tags.push({
        key: 'price',
        label: found.label,
        onRemove: () => onChange({ ...filters, priceRangeId: 'all' }),
      });
    }
  }

  filters.sizes.forEach((s) => {
    tags.push({
      key: `size-${s}`,
      label: `Size: ${s}`,
      onRemove: () =>
        onChange({ ...filters, sizes: filters.sizes.filter((x) => x !== s) }),
    });
  });

  filters.colors.forEach((col) => {
    tags.push({
      key: `color-${col}`,
      label: `Color: ${col}`,
      onRemove: () =>
        onChange({ ...filters, colors: filters.colors.filter((x) => x !== col) }),
    });
  });

  if (filters.availability === 'in-stock') {
    tags.push({
      key: 'avail',
      label: 'In Stock Only',
      onRemove: () => onChange({ ...filters, availability: 'all' }),
    });
  } else if (filters.availability === 'on-sale') {
    tags.push({
      key: 'avail',
      label: 'On Sale',
      onRemove: () => onChange({ ...filters, availability: 'all' }),
    });
  }

  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 py-3">
      <span className="text-[11px] uppercase tracking-editorial text-ink-muted mr-1">
        Active Filters:
      </span>
      {tags.map((tag) => (
        <button
          key={tag.key}
          type="button"
          onClick={tag.onRemove}
          aria-label={`Remove filter ${tag.label}`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-subtle border border-line text-xs text-ink hover:border-ink-strong transition-colors"
        >
          <span>{tag.label}</span>
          <X className="w-3 h-3 text-ink-secondary" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-xs text-accent hover:underline underline-editorial ml-1"
      >
        Clear all
      </button>
    </div>
  );
}
