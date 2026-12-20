import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, PackagePlus, Search, X } from 'lucide-react';
import { formatINR, formatOrderDate } from '../../utils/formatters';
import OrderDetails from '../OrderDetails';

const ORDER_STATUSES = ['Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['Paid', 'Pending', 'Paid on Delivery', 'Refunded'];

export default function AdminOrdersTab({
  orders,
  onUpdateOrderStatus,
  onCreateSampleOrder,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [inspectedOrderId, setInspectedOrderId] = useState(null);
  const dialogRef = useRef(null);

  const inspectedOrder = useMemo(
    () => orders.find((o) => o.id === inspectedOrderId) || null,
    [orders, inspectedOrderId]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (inspectedOrder && !dialog.open) {
      dialog.showModal();
    } else if (!inspectedOrder && dialog.open) {
      dialog.close();
    }
  }, [inspectedOrder]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.orderStatus !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        order.id,
        order.address?.fullName,
        order.address?.city,
        order.address?.pinCode,
        order.paymentMethod,
        ...(order.items || []).map((i) => i.name),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [orders, search, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-surface border border-line p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="admin-order-search" className="sr-only">
            Search orders
          </label>
          <Search
            className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="admin-order-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, client name, city, or garment..."
            className="w-full h-10 pl-9 pr-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {['all', ...ORDER_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs uppercase tracking-editorial border transition-colors ${
                  statusFilter === status
                    ? 'bg-ink text-canvas border-ink'
                    : 'bg-canvas text-ink-secondary border-line hover:border-ink-strong hover:text-ink'
                }`}
              >
                {status === 'all' ? 'All' : status}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onCreateSampleOrder}
            className="h-9 px-3.5 border border-line-strong text-xs uppercase tracking-editorial font-medium text-ink hover:bg-subtle inline-flex items-center gap-1.5 transition-colors"
          >
            <PackagePlus className="w-3.5 h-3.5" aria-hidden="true" />
            Sample Order
          </button>
        </div>
      </div>

      {/* Orders Table */}
      {filteredOrders.length === 0 ? (
        <div className="bg-surface border border-line p-12 text-center space-y-3">
          <p className="font-display text-2xl text-ink">
            {orders.length === 0 ? 'No Orders Placed Yet' : 'No Matching Orders'}
          </p>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            {orders.length === 0
              ? 'Complete a checkout on the storefront or generate a sample order to test fulfillment status updates.'
              : 'Adjust your search query or fulfillment status filter.'}
          </p>
          {orders.length === 0 && (
            <button
              type="button"
              onClick={onCreateSampleOrder}
              className="mt-2 px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
            >
              Generate Sample Order
            </button>
          )}
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="admin-orders-caption"
          className="bg-surface border border-line overflow-x-auto"
        >
          <table className="w-full min-w-[880px] border-collapse text-left">
            <caption id="admin-orders-caption" className="sr-only">
              KORA customer orders and fulfillment management
            </caption>
            <thead className="bg-subtle border-b border-line text-[11px] uppercase tracking-editorial text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Order Reference
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Customer &amp; Destination
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Garments
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Total
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Payment Status
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Fulfillment
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Inspect
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-subtle/45 transition-colors">
                  <td className="px-4 py-3.5 align-middle">
                    <span className="font-semibold text-ink tabular-nums block">{order.id}</span>
                    <span className="text-xs text-ink-muted tabular-nums">
                      {formatOrderDate(order.createdAt)}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 align-middle">
                    <span className="font-medium text-ink block">
                      {order.address?.fullName || 'Guest'}
                    </span>
                    <span className="text-xs text-ink-muted tabular-nums">
                      {order.address?.city}, {order.address?.pinCode}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {(order.items || []).slice(0, 3).map((item, idx) => (
                          <img
                            key={`${item.productId}-${idx}`}
                            src={item.image}
                            alt={item.name}
                            className="w-8 h-10 object-cover border border-surface bg-subtle"
                          />
                        ))}
                      </div>
                      <span className="text-xs text-ink-secondary tabular-nums">
                        {order.itemCount} pc{order.itemCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-middle tabular-nums whitespace-nowrap">
                    <span className="font-semibold text-ink block">
                      {formatINR(order.pricing?.totalPayable)}
                    </span>
                    <span className="text-xs text-ink-muted">{order.paymentMethod}</span>
                  </td>

                  <td className="px-4 py-3.5 align-middle">
                    <select
                      aria-label={`Payment status for ${order.id}`}
                      value={order.paymentStatus}
                      onChange={(e) =>
                        onUpdateOrderStatus(order.id, { paymentStatus: e.target.value })
                      }
                      className="h-9 px-2.5 border border-line bg-canvas text-xs font-medium text-ink focus:border-ink-strong focus:outline-none"
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-4 py-3.5 align-middle">
                    <select
                      aria-label={`Order status for ${order.id}`}
                      value={order.orderStatus}
                      onChange={(e) =>
                        onUpdateOrderStatus(order.id, { orderStatus: e.target.value })
                      }
                      className={`h-9 px-2.5 border text-xs font-semibold focus:outline-none ${
                        order.orderStatus === 'Delivered'
                          ? 'bg-status-success-soft border-status-success/40 text-status-success'
                          : order.orderStatus === 'Cancelled'
                            ? 'bg-status-error-soft border-status-error/40 text-status-error'
                            : 'bg-accent-soft border-accent/40 text-accent'
                      }`}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-4 py-3.5 align-middle text-right">
                    <button
                      type="button"
                      onClick={() => setInspectedOrderId(order.id)}
                      className="px-3 py-1.5 border border-line text-xs uppercase tracking-editorial font-medium text-ink hover:border-ink-strong hover:bg-subtle inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Detail Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="order-inspect-title"
        onCancel={(e) => {
          e.preventDefault();
          setInspectedOrderId(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setInspectedOrderId(null);
        }}
        className="kora-modal"
      >
        {inspectedOrder && (
          <div className="w-[min(56rem,calc(100vw-2rem))] max-h-[90svh] bg-canvas border border-line-strong shadow-[0_28px_72px_rgba(18,18,16,0.24)] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-surface border-b border-line flex items-center justify-between gap-4 shrink-0">
              <h1 id="order-inspect-title" className="font-display text-2xl text-ink">
                Order Inspection
              </h1>
              <button
                type="button"
                onClick={() => setInspectedOrderId(null)}
                aria-label="Close order inspection"
                className="p-2 -mr-2 text-ink-muted hover:text-ink hover:bg-subtle transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <OrderDetails order={inspectedOrder} />
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
