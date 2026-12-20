import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, Loader2, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';
import CheckoutSteps from '../components/CheckoutSteps';
import PaymentSelector from '../components/PaymentSelector';
import UPIPaymentSimulator from '../components/UPIPaymentSimulator';
import CartSummary from '../components/CartSummary';

export default function CheckoutPaymentPage() {
  const {
    cart,
    cartSummary,
    buyNowItems,
    buyNowSummary,
    selectedAddress,
    profile,
    placeOrder,
  } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isBuyNow = searchParams.get('mode') === 'buy-now';

  const checkoutItems = isBuyNow ? buyNowItems : cart;
  const checkoutSummary = isBuyNow ? buyNowSummary : cartSummary;

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentStage, setPaymentStage] = useState('idle'); // 'idle' | 'processing' | 'success'
  const [paymentMeta, setPaymentMeta] = useState({
    amount: 0,
    upiId: '',
    orderId: '',
  });
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const defaultUpiId = `${(selectedAddress?.fullName || profile?.name || 'aarav.mehta')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')}@okaxis`;

  // Flipkart-style centered on-page payment processing & payment successful state
  if (paymentStage === 'processing' || paymentStage === 'success') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div
          role="status"
          aria-live="polite"
          className="min-h-[60vh] flex items-center justify-center"
        >
          <div className="w-full max-w-md bg-surface border border-line-strong p-8 sm:p-10 text-center space-y-5 shadow-[0_16px_44px_rgba(18,18,16,0.08)]">
            {paymentStage === 'processing' ? (
              <>
                <div className="w-16 h-16 mx-auto rounded-full bg-subtle border border-line flex items-center justify-center">
                  <Loader2
                    className="w-8 h-8 text-ink animate-spin"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
                <div className="space-y-1.5">
                  <h1 className="font-display text-2xl sm:text-3xl text-ink">
                    Processing Payment
                  </h1>
                  <p className="text-sm text-ink-secondary">
                    Verifying UPI payment of{' '}
                    <span className="font-semibold text-ink tabular-nums">
                      {formatINR(paymentMeta.amount)}
                    </span>{' '}
                    for <span className="font-medium text-ink">{paymentMeta.upiId}</span>
                  </p>
                </div>
                <p className="text-xs text-ink-muted pt-2 border-t border-line">
                  Please wait while we confirm your transaction. Do not refresh or press back.
                </p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 mx-auto rounded-full bg-status-success text-white flex items-center justify-center">
                  <Check className="w-8 h-8" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-editorial font-semibold text-status-success">
                    UPI Transaction Approved
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl text-ink">
                    Payment Successful
                  </h1>
                  <p className="text-2xl font-semibold text-ink tabular-nums pt-1">
                    {formatINR(paymentMeta.amount)}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    Paid via {paymentMeta.upiId} · Order {paymentMeta.orderId}
                  </p>
                </div>
                <div className="pt-3 border-t border-line space-y-3">
                  <p className="text-xs text-ink-muted">
                    Redirecting to your order confirmation…
                  </p>
                  <Link
                    to={`/order-success/${paymentMeta.orderId}`}
                    replace
                    className="inline-block px-6 py-2.5 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
                  >
                    View Order Confirmation
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl text-ink">Nothing to Pay For</h1>
        <p className="text-sm text-ink-secondary">
          Your {isBuyNow ? 'express checkout selection' : 'bag'} is empty. Add items before completing payment.
        </p>
        <Link
          to="/shop"
          className="inline-block px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  if (!selectedAddress) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl text-ink">Delivery Address Required</h1>
        <p className="text-sm text-ink-secondary">
          Please select or create a delivery address before selecting a payment method.
        </p>
        <Link
          to={isBuyNow ? '/checkout?mode=buy-now' : '/checkout'}
          className="inline-block px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
        >
          Select Delivery Address
        </Link>
      </div>
    );
  }

  const handlePlaceCODOrder = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const order = placeOrder({ paymentMethod: 'COD', isBuyNow });
    if (order) {
      showToast({
        title: 'Order Placed Successfully',
        description: `Order ${order.id} confirmed via Cash on Delivery.`,
        variant: 'success',
      });
      navigate(`/order-success/${order.id}`, { replace: true });
    } else {
      setIsSubmitting(false);
    }
  };

  const handleSimulateUPI = (upiId) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const amountPaid = checkoutSummary.totalPayable;
    setPaymentMeta({ amount: amountPaid, upiId, orderId: '' });
    setPaymentStage('processing');

    const t1 = setTimeout(() => {
      const order = placeOrder({ paymentMethod: 'UPI', upiId, isBuyNow });
      if (order) {
        setPaymentMeta({ amount: amountPaid, upiId, orderId: order.id });
        setPaymentStage('success');
        showToast({
          title: 'Payment Successful',
          description: `Order ${order.id} confirmed.`,
          variant: 'success',
        });

        const t2 = setTimeout(() => {
          navigate(`/order-success/${order.id}`, { replace: true });
        }, 1700);
        timersRef.current.push(t2);
      } else {
        setIsSubmitting(false);
        setPaymentStage('idle');
      }
    }, 1300);
    timersRef.current.push(t1);
  };

  const addressBackHref = isBuyNow ? '/checkout?mode=buy-now' : '/checkout';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-4">
        <Link
          to={addressBackHref}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Address
        </Link>
      </div>

      <h1 className="font-display text-3xl sm:text-4xl text-ink mb-6">Payment</h1>

      <CheckoutSteps currentStep="payment" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 min-w-0 space-y-8">
          {/* Selected Address Summary Banner */}
          <div className="bg-surface border border-line p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-ink mt-1 shrink-0" aria-hidden="true" />
              <div className="text-sm space-y-0.5">
                <p className="text-[11px] uppercase tracking-editorial text-ink-muted">
                  Delivering To
                </p>
                <p className="font-semibold text-ink">{selectedAddress.fullName}</p>
                <p className="text-ink-secondary">
                  {selectedAddress.house}, {selectedAddress.street}, {selectedAddress.city},{' '}
                  {selectedAddress.state} — {selectedAddress.pinCode}
                </p>
                <p className="text-xs text-ink-muted tabular-nums">
                  Mobile: +91 {selectedAddress.mobile}
                </p>
              </div>
            </div>
            <Link
              to={addressBackHref}
              className="text-xs uppercase tracking-editorial font-medium text-ink underline underline-editorial hover:text-accent shrink-0"
            >
              Change
            </Link>
          </div>

          {/* Payment Method Selection */}
          <PaymentSelector
            selectedMethod={paymentMethod}
            onSelect={setPaymentMethod}
            disabled={isSubmitting}
          />

          {/* Option A: Cash on Delivery */}
          {paymentMethod === 'COD' && (
            <div className="border border-line-strong bg-surface p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-line">
                <div>
                  <h2 className="font-medium text-ink">Cash on Delivery</h2>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    Pay in cash or via courier UPI scanner when your parcel arrives.
                  </p>
                </div>
                <div className="sm:text-right tabular-nums">
                  <span className="text-xs text-ink-muted block">Final Amount Payable</span>
                  <span className="text-xl font-semibold text-ink">
                    {formatINR(checkoutSummary.totalPayable)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handlePlaceCODOrder}
                className="w-full sm:w-auto h-12 px-8 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium inline-flex items-center justify-center gap-2 hover:bg-ink/88 disabled:opacity-55 disabled:pointer-events-none transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {isSubmitting ? 'Placing Order…' : `Place Order (${formatINR(checkoutSummary.totalPayable)})`}
              </button>
            </div>
          )}

          {/* Option B: UPI Payment */}
          {paymentMethod === 'UPI' && (
            <UPIPaymentSimulator
              amount={checkoutSummary.totalPayable}
              defaultUpiId={defaultUpiId}
              isProcessing={isSubmitting}
              onPay={handleSimulateUPI}
            />
          )}
        </div>

        <div className="lg:col-span-4">
          <CartSummary summary={checkoutSummary} showPromoInput={false} />
        </div>
      </div>
    </div>
  );
}
