import React, { useState } from 'react';
import { ArrowRight, Tag, X } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function CartSummary({
  summary,
  onApplyPromo,
  onCheckout,
  checkoutLabel = 'Proceed to Checkout',
  showPromoInput = true,
}) {
  const [promoInput, setPromoInput] = useState(summary.promoCode || '');
  const [promoError, setPromoError] = useState('');

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    const res = onApplyPromo(promoInput);
    if (!res.ok) {
      setPromoError(res.message);
    } else {
      setPromoError('');
    }
  };

  const handleClearPromo = () => {
    setPromoInput('');
    setPromoError('');
    onApplyPromo('');
  };

  return (
    <aside
      aria-label="Order summary"
      className="bg-surface border border-line p-6 space-y-5 sticky top-28"
    >
      <h2 className="font-display text-xl text-ink pb-3 border-b border-line">
        Order Summary
      </h2>

      {/* Free Shipping Indicator */}
      {summary.subtotal > 0 && (
        <div className="p-3 bg-subtle/70 border border-line text-xs text-ink-secondary">
          {summary.amountForFreeShipping === 0 ? (
            <span className="text-status-success font-medium">
              Your order qualifies for complimentary studio shipping.
            </span>
          ) : (
            <span>
              Add <strong className="text-ink tabular-nums">{formatINR(summary.amountForFreeShipping)}</strong>{' '}
              more for complimentary shipping.
            </span>
          )}
        </div>
      )}

      {/* Promo Code Input */}
      {showPromoInput && onApplyPromo && (
        <div className="space-y-2">
          <form onSubmit={handlePromoSubmit} className="flex gap-2">
            <label htmlFor="promo-code-input" className="sr-only">
              Promo code
            </label>
            <div className="relative flex-1">
              <Tag
                className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="promo-code-input"
                type="text"
                value={promoInput}
                onChange={(e) => {
                  setPromoInput(e.target.value.toUpperCase());
                  setPromoError('');
                }}
                placeholder="Promo code (KORA10)"
                className="w-full h-10 pl-8 pr-8 bg-canvas border border-line text-xs uppercase tracking-wider focus:border-ink-strong focus:outline-none"
              />
              {summary.promoCode && (
                <button
                  type="button"
                  onClick={handleClearPromo}
                  aria-label="Remove promo code"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-4 h-10 border border-line-strong text-xs uppercase tracking-editorial font-medium hover:bg-ink hover:text-canvas transition-colors"
            >
              Apply
            </button>
          </form>
          {promoError && <p className="text-xs text-status-error">{promoError}</p>}
          {summary.promoReason && !promoError && (
            <p className="text-xs text-accent">{summary.promoReason}</p>
          )}
          {summary.promoApplied && (
            <p className="text-xs text-status-success font-medium">
              Code {summary.promoCode} applied — saving {formatINR(summary.promoDiscount)}.
            </p>
          )}
        </div>
      )}

      {/* Breakdown Rows */}
      <dl className="space-y-2.5 text-sm pt-2 border-t border-line tabular-nums">
        <div className="flex justify-between text-ink-secondary">
          <dt>Bag Subtotal</dt>
          <dd className="text-ink font-medium">{formatINR(summary.subtotal)}</dd>
        </div>

        {summary.productSavings > 0 && (
          <div className="flex justify-between text-status-success text-xs">
            <dt>Catalog Price Savings</dt>
            <dd>-{formatINR(summary.productSavings)}</dd>
          </div>
        )}

        {summary.promoDiscount > 0 && (
          <div className="flex justify-between text-status-success">
            <dt>Promo Discount ({summary.promoCode})</dt>
            <dd>-{formatINR(summary.promoDiscount)}</dd>
          </div>
        )}

        <div className="flex justify-between text-ink-secondary">
          <dt>Shipping Charges</dt>
          <dd className="text-ink font-medium">
            {summary.shippingCharge === 0 ? 'Complimentary' : formatINR(summary.shippingCharge)}
          </dd>
        </div>

        <div className="flex justify-between items-baseline pt-3 border-t border-line text-base font-semibold text-ink">
          <dt>Total Payable</dt>
          <dd className="text-lg">{formatINR(summary.totalPayable)}</dd>
        </div>
      </dl>

      {onCheckout && (
        <button
          type="button"
          onClick={onCheckout}
          className="w-full h-12 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium inline-flex items-center justify-center gap-2 hover:bg-ink/88 transition-colors"
        >
          {checkoutLabel}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </aside>
  );
}
