import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';
import CheckoutSteps from '../components/CheckoutSteps';
import AddressSelector from '../components/AddressSelector';
import CartSummary from '../components/CartSummary';

export default function CheckoutAddressPage() {
  const {
    cart,
    cartSummary,
    buyNowItems,
    buyNowSummary,
    selectedAddress,
  } = useStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [addressError, setAddressError] = useState('');

  const isBuyNow = searchParams.get('mode') === 'buy-now';
  const checkoutItems = isBuyNow ? buyNowItems : cart;
  const checkoutSummary = isBuyNow ? buyNowSummary : cartSummary;

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl text-ink">No Items to Checkout</h1>
        <p className="text-sm text-ink-secondary">
          Your {isBuyNow ? 'express checkout selection' : 'shopping bag'} is currently empty.
          Add garments before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-block px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  const handleContinueToPayment = () => {
    if (!selectedAddress) {
      setAddressError('Please add and select a delivery address before continuing.');
      return;
    }
    setAddressError('');
    navigate(isBuyNow ? '/checkout/payment?mode=buy-now' : '/checkout/payment');
  };

  const backHref =
    isBuyNow && checkoutItems[0]
      ? `/product/${checkoutItems[0].product.slug}`
      : '/cart';
  const backLabel = isBuyNow ? 'Back to Product' : 'Back to Bag';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-4">
        <Link
          to={backHref}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          {backLabel}
        </Link>
      </div>

      <h1 className="font-display text-3xl sm:text-4xl text-ink mb-6">
        {isBuyNow ? 'Express Checkout' : 'Checkout'}
      </h1>

      <CheckoutSteps currentStep="address" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 min-w-0 space-y-6">
          <AddressSelector selectable />

          {addressError && (
            <p role="alert" className="text-sm text-status-error font-medium">
              {addressError}
            </p>
          )}

          {/* Compact Dispatch Preview */}
          <div className="bg-surface border border-line p-5">
            <h3 className="text-xs uppercase tracking-editorial font-semibold text-ink mb-3">
              Items in Dispatch ({checkoutItems.reduce((s, i) => s + i.quantity, 0)})
            </h3>
            <ul className="divide-y divide-line">
              {checkoutItems.map((item) => (
                <li key={item.key} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      width={40}
                      height={50}
                      className="w-10 h-12 object-cover bg-subtle shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-ink truncate">{item.product.name}</p>
                      <p className="text-xs text-ink-muted">
                        Size {item.size} · {item.color} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium tabular-nums shrink-0">
                    {formatINR(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-4">
          <CartSummary
            summary={checkoutSummary}
            showPromoInput={false}
            onCheckout={handleContinueToPayment}
            checkoutLabel="Continue to Payment"
          />
        </div>
      </div>
    </div>
  );
}
