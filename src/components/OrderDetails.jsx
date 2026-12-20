import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, MapPin } from 'lucide-react';
import { formatINR, formatOrderDate } from '../utils/formatters';

export default function OrderDetails({ order }) {
  return (
    <div className="bg-surface border border-line p-6 sm:p-8 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-editorial text-ink-muted">Order Reference</p>
          <h2 className="font-display text-2xl sm:text-3xl text-ink mt-1 tabular-nums">
            {order.id}
          </h2>
          <p className="text-xs text-ink-secondary mt-1">
            Placed on {formatOrderDate(order.createdAt)}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs uppercase tracking-editorial font-semibold self-start sm:self-auto ${
            order.orderStatus === 'Delivered'
              ? 'bg-status-success-soft text-status-success'
              : order.orderStatus === 'Cancelled'
                ? 'bg-status-error-soft text-status-error'
                : 'bg-accent-soft text-accent'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          {order.orderStatus}
        </span>
      </div>

      {/* Address & Payment */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 bg-subtle/50 border border-line space-y-1.5 text-sm">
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
          {order.address.instructions && (
            <p className="text-xs text-ink-secondary italic pt-1">
              Note: {order.address.instructions}
            </p>
          )}
        </div>

        <div className="p-4 bg-subtle/50 border border-line space-y-2 text-sm">
          <div className="flex items-center gap-2 text-xs uppercase tracking-editorial text-ink-muted font-medium">
            <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Payment Details</span>
          </div>
          <div className="flex justify-between pt-1">
            <span className="text-ink-secondary">Method</span>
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
            <span className="text-ink-secondary">Fulfillment</span>
            <span
              className={`font-semibold ${
                order.orderStatus === 'Delivered'
                  ? 'text-status-success'
                  : order.orderStatus === 'Cancelled'
                    ? 'text-status-error'
                    : 'text-accent'
              }`}
            >
              {order.orderStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Items Snapshot */}
      <div>
        <h3 className="text-xs uppercase tracking-editorial font-semibold text-ink mb-3">
          Items in Order ({order.itemCount})
        </h3>
        <ul className="border-t border-line divide-y divide-line">
          {order.items.map((item, idx) => (
            <li key={`${item.productId}-${idx}`} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <Link
                  to={`/product/${item.slug}`}
                  className="w-16 aspect-[4/5] bg-subtle border border-line shrink-0 overflow-hidden"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    width={128}
                    height={160}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="min-w-0 space-y-1">
                  <Link
                    to={`/product/${item.slug}`}
                    className="text-sm font-medium text-ink hover:underline underline-editorial block truncate"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-ink-secondary">
                    Size {item.size} · {item.color}
                  </p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {formatINR(item.price)} × {item.quantity}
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

      {/* Pricing Summary */}
      <dl className="pt-4 border-t border-line space-y-2 text-sm tabular-nums max-w-sm ml-auto">
        <div className="flex justify-between text-ink-secondary">
          <dt>Subtotal</dt>
          <dd className="text-ink">{formatINR(order.pricing.subtotal)}</dd>
        </div>
        {order.pricing.promoDiscount > 0 && (
          <div className="flex justify-between text-status-success">
            <dt>Promo Discount ({order.pricing.promoCode})</dt>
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
          <dt>Order Total</dt>
          <dd>{formatINR(order.pricing.totalPayable)}</dd>
        </div>
      </dl>
    </div>
  );
}
