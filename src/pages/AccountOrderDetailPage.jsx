import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import AccountLayout from '../components/AccountLayout';
import OrderDetails from '../components/OrderDetails';

export default function AccountOrderDetailPage() {
  const { orderId } = useParams();
  const { getOrderById } = useStore();
  const order = getOrderById(orderId);

  return (
    <AccountLayout
      title="Order Details"
      subtitle="Complete garment snapshot, delivery destination, and payment summary."
    >
      <div className="space-y-5">
        <Link
          to="/account/orders"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial font-medium text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Order History
        </Link>

        {!order ? (
          <div className="bg-surface border border-line p-10 text-center space-y-3">
            <h2 className="font-display text-2xl text-ink">Order Not Found</h2>
            <p className="text-sm text-ink-secondary">
              No order with ID <span className="font-medium text-ink">{orderId}</span> exists in
              your LocalStorage history.
            </p>
            <Link
              to="/account/orders"
              className="inline-block px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
            >
              Return to Orders
            </Link>
          </div>
        ) : (
          <OrderDetails order={order} />
        )}
      </div>
    </AccountLayout>
  );
}
