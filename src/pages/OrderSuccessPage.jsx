import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, PackageCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, formatOrderDate } from '../utils/formatters';
import CheckoutSteps from '../components/CheckoutSteps';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const { getOrderById } = useStore();
  const order = getOrderById(orderId);

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl text-ink">Order Record Not Found</h1>
        <p className="text-sm text-ink-secondary">
          We couldn&apos;t locate order <span className="font-medium text-ink">{orderId}</span> in
          your browser history.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/account/orders"
            className="px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
          >
            View Order History
          </Link>
          <Link
            to="/shop"
            className="px-6 py-3 border border-line-strong text-xs uppercase tracking-editorial font-medium"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <CheckoutSteps currentStep="confirmed" />

      <div className="bg-surface border border-line-strong p-6 sm:p-10 space-y-8">
        {/* Confirmation Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
          <div className="flex items-start gap-3.5">
            <CheckCircle2 className="w-7 h-7 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs uppercase tracking-editorial text-status-success font-semibold">
                Order Confirmed · {order.orderStatus}
              </p>
              <h1 className="font-display text-3xl text-ink mt-1">
                Thank you for your order
              </h1>
              <p className="text-sm text-ink-secondary mt-1">
                Placed on {formatOrderDate(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="sm:text-right tabular-nums">
            <span className="text-[11px] uppercase tracking-editorial text-ink-muted block">
              Order ID
            </span>
            <span className="text-sm font-semibold text-ink">{order.id}</span>
          </div>
        </div>

        {/* Order Metadata Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-subtle/60 border border-line space-y-1.5 text-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-ink-muted font-medium">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Delivery Address</span>
            </div>
            <p className="font-semibold text-ink pt-1">{order.address.fullName}</p>
            <p className="text-ink-secondary">
              {order.address.house}, {order.address.street}
            </p>
            <p className="text-ink-secondary tabular-nums">
              {order.address.city}, {order.address.state} — {order.address.pinCode}
            </p>
            <p className="text-xs text-ink-muted tabular-nums">
              Mobile: +91 {order.address.mobile}
            </p>
          </div>

          <div className="p-4 bg-subtle/60 border border-line space-y-2 text-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-ink-muted font-medium">
              <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Payment &amp; Status</span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="text-ink-secondary">Payment Method</span>
              <span className="font-medium text-ink">{order.paymentMethod}</span>
            </div>
            {order.upiId && (
              <div className="flex justify-between">
                <span className="text-ink-secondary">Simulated UPI ID</span>
                <span className="font-medium text-ink">{order.upiId}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-ink-secondary">Payment Status</span>
              <span className="font-medium text-status-success">{order.paymentStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Order Status</span>
              <span className="font-semibold text-status-success">{order.orderStatus}</span>
            </div>
          </div>
        </div>

        {/* Purchased Items Snapshot */}
        <div>
          <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink mb-3">
            Purchased Garments ({order.itemCount})
          </h2>
          <ul className="border-t border-line divide-y divide-line">
            {order.items.map((item, idx) => (
              <li key={`${item.productId}-${idx}`} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    width={52}
                    height={65}
                    className="w-13 h-16 object-cover bg-subtle border border-line shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Size {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-ink tabular-nums shrink-0">
                  {formatINR(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <dl className="pt-4 border-t border-line space-y-2 text-sm tabular-nums max-w-sm ml-auto">
          <div className="flex justify-between text-ink-secondary">
            <dt>Subtotal</dt>
            <dd className="text-ink">{formatINR(order.pricing.subtotal)}</dd>
          </div>
          {order.pricing.promoDiscount > 0 && (
            <div className="flex justify-between text-status-success">
              <dt>Promo ({order.pricing.promoCode})</dt>
              <dd>-{formatINR(order.pricing.promoDiscount)}</dd>
            </div>
          )}
          <div className="flex justify-between text-ink-secondary">
            <dt>Shipping</dt>
            <dd className="text-ink">
              {order.pricing.shippingCharge === 0
                ? 'Complimentary'
                : formatINR(order.pricing.shippingCharge)}
            </dd>
          </div>
          <div className="flex justify-between pt-2 border-t border-line text-base font-semibold text-ink">
            <dt>Total Paid / Payable</dt>
            <dd>{formatINR(order.pricing.totalPayable)}</dd>
          </div>
        </dl>

        {/* Actions */}
        <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/account/orders/${order.id}`}
            className="px-6 py-3 border border-line-strong text-xs uppercase tracking-editorial font-medium text-ink hover:bg-subtle transition-colors"
          >
            View Order Details
          </Link>
          <Link
            to="/shop"
            className="px-7 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium inline-flex items-center gap-2 hover:bg-ink/88 transition-colors"
          >
            Continue Shopping
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
