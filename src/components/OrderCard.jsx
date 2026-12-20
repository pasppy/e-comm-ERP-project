import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { formatINR, formatOrderDate } from '../utils/formatters';

export default function OrderCard({ order }) {
  return (
    <article className="bg-surface border border-line hover:border-ink/60 transition-colors">
      {/* Header Metadata */}
      <div className="p-4 sm:p-5 bg-subtle/50 border-b border-line flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div>
            <span className="uppercase tracking-editorial text-ink-muted block">Order ID</span>
            <span className="font-semibold text-ink tabular-nums">{order.id}</span>
          </div>
          <div>
            <span className="uppercase tracking-editorial text-ink-muted block">Placed On</span>
            <span className="text-ink tabular-nums">{formatOrderDate(order.createdAt)}</span>
          </div>
          <div>
            <span className="uppercase tracking-editorial text-ink-muted block">Payment</span>
            <span className="text-ink">
              {order.paymentMethod} · <span className="text-status-success font-medium">{order.paymentStatus}</span>
            </span>
          </div>
          <div>
            <span className="uppercase tracking-editorial text-ink-muted block">Total</span>
            <span className="font-semibold text-ink tabular-nums">
              {formatINR(order.pricing.totalPayable)}
            </span>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] uppercase tracking-editorial font-semibold ${
            order.orderStatus === 'Delivered'
              ? 'bg-status-success-soft text-status-success'
              : order.orderStatus === 'Cancelled'
                ? 'bg-status-error-soft text-status-error'
                : 'bg-accent-soft text-accent'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          {order.orderStatus}
        </span>
      </div>

      {/* Items List */}
      <div className="p-4 sm:p-5 space-y-4">
        <ul className="divide-y divide-line">
          {order.items.map((item, idx) => (
            <li key={`${item.productId}-${idx}`} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <Link
                  to={`/product/${item.slug}`}
                  className="w-14 aspect-[4/5] bg-subtle border border-line shrink-0 overflow-hidden"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    width={112}
                    height={140}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    className="text-sm font-medium text-ink hover:underline underline-editorial truncate block"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-ink-secondary mt-0.5 tabular-nums">
                    Size {item.size} · {item.color} · Qty {item.quantity}
                  </p>
                </div>
              </div>
              <span className="text-sm font-medium text-ink tabular-nums shrink-0">
                {formatINR(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>

        {/* Footer Address + Detail CTA */}
        <div className="pt-4 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-ink-secondary flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-ink-muted shrink-0" aria-hidden="true" />
            <span>
              Delivered to <strong className="text-ink font-medium">{order.address.fullName}</strong>,{' '}
              {order.address.city} ({order.address.pinCode})
            </span>
          </p>

          <Link
            to={`/account/orders/${order.id}`}
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial font-medium text-ink hover:text-accent underline underline-editorial self-start sm:self-auto"
          >
            View Order Details
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
