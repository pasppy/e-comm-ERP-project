import React from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import AccountLayout from '../components/AccountLayout';
import OrderCard from '../components/OrderCard';

export default function AccountOrdersPage() {
  const { orders } = useStore();

  return (
    <AccountLayout
      title="Order History"
      subtitle="All completed Cash on Delivery and simulated UPI orders are stored locally."
    >
      {orders.length === 0 ? (
        <div className="bg-surface border border-line p-12 text-center space-y-4">
          <div className="w-12 h-12 mx-auto border border-line bg-subtle flex items-center justify-center text-ink-secondary">
            <Package className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl text-ink">No Orders Placed Yet</h2>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            Once you complete a purchase using Cash on Delivery or simulated UPI, your
            orders will appear here marked as Delivered.
          </p>
          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-block px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
            >
              Browse Collection
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </AccountLayout>
  );
}
