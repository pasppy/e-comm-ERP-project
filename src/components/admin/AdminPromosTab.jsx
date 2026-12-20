import React, { useState } from 'react';
import { Plus, Tag, Trash2 } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export default function AdminPromosTab({
  promos,
  onAddPromo,
  onTogglePromo,
  onDeletePromo,
}) {
  const [form, setForm] = useState({
    code: '',
    type: 'percent',
    value: '15',
    minSubtotal: '2999',
    description: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onAddPromo(form);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setError('');
    setForm({
      code: '',
      type: 'percent',
      value: '15',
      minSubtotal: '2999',
      description: '',
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Create Promo Form */}
      <section className="lg:col-span-5 bg-surface border border-line p-5 space-y-4">
        <div className="border-b border-line pb-3">
          <h2 className="font-display text-xl text-ink">Create Promo Code</h2>
          <p className="text-xs text-ink-secondary mt-0.5">
            Active codes work immediately inside the customer Shopping Bag.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="promo-code" className="block text-xs font-medium text-ink mb-1">
              Promo Code <span className="text-status-error">*</span>
            </label>
            <input
              id="promo-code"
              type="text"
              value={form.code}
              onChange={(e) => {
                setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }));
                setError('');
              }}
              placeholder="e.g., WINTER15"
              className="w-full h-11 px-3.5 border border-line bg-canvas text-sm uppercase tracking-wider focus:border-ink-strong focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="promo-type" className="block text-xs font-medium text-ink mb-1">
                Discount Type
              </label>
              <select
                id="promo-type"
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                className="w-full h-11 px-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>

            <div>
              <label htmlFor="promo-val" className="block text-xs font-medium text-ink mb-1">
                {form.type === 'percent' ? 'Percent Off (%)' : 'Flat Off (₹)'}
              </label>
              <input
                id="promo-val"
                type="number"
                min="1"
                max={form.type === 'percent' ? '90' : undefined}
                value={form.value}
                onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
                className="w-full h-11 px-3.5 border border-line bg-canvas text-sm tabular-nums focus:border-ink-strong focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="promo-min" className="block text-xs font-medium text-ink mb-1">
              Minimum Bag Subtotal (₹)
            </label>
            <input
              id="promo-min"
              type="number"
              min="0"
              step="100"
              value={form.minSubtotal}
              onChange={(e) => setForm((p) => ({ ...p, minSubtotal: e.target.value }))}
              className="w-full h-11 px-3.5 border border-line bg-canvas text-sm tabular-nums focus:border-ink-strong focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="promo-desc" className="block text-xs font-medium text-ink mb-1">
              Internal Note / Description
            </label>
            <input
              id="promo-desc"
              type="text"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Seasonal archive event discount"
              className="w-full h-11 px-3.5 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-status-error font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-11 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium inline-flex items-center justify-center gap-1.5 hover:bg-ink/88 transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Promo Code
          </button>
        </form>
      </section>

      {/* Existing Promos */}
      <section className="lg:col-span-7 bg-surface border border-line">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl text-ink">Active &amp; Archived Promos</h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Toggle availability or remove seasonal discount codes.
            </p>
          </div>
          <span className="text-xs text-ink-muted tabular-nums">
            {promos.length} code{promos.length === 1 ? '' : 's'}
          </span>
        </div>

        {promos.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-secondary">
            No promo codes configured. Create one to offer storefront discounts.
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {promos.map((promo) => (
              <li
                key={promo.id}
                className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-subtle border border-line font-semibold text-xs tracking-wider text-ink">
                      <Tag className="w-3 h-3 text-accent" aria-hidden="true" />
                      {promo.code}
                    </span>
                    <span
                      className={`text-[11px] uppercase tracking-editorial font-medium px-2 py-0.5 ${
                        promo.active
                          ? 'bg-status-success-soft text-status-success'
                          : 'bg-subtle text-ink-muted'
                      }`}
                    >
                      {promo.active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-sm text-ink">
                    {promo.type === 'percent'
                      ? `${promo.value}% off`
                      : `Flat ${formatINR(promo.value)} off`}{' '}
                    <span className="text-ink-secondary">
                      · Min spend {formatINR(promo.minSubtotal)}
                    </span>
                  </p>
                  {promo.description && (
                    <p className="text-xs text-ink-muted">{promo.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onTogglePromo(promo.id)}
                    className="px-3.5 py-1.5 border border-line-strong text-xs uppercase tracking-editorial font-medium hover:bg-subtle transition-colors"
                  >
                    {promo.active ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePromo(promo.id)}
                    aria-label={`Delete promo ${promo.code}`}
                    className="p-2 text-ink-muted hover:text-status-error hover:bg-status-error-soft transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
