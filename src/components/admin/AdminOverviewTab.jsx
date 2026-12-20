import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';
import { formatINR, formatOrderDate } from '../../utils/formatters';

export default function AdminOverviewTab({
  products,
  orders,
  promos,
  onAddProduct,
  onEditProduct,
  onQuickRestock,
  onNavigateTab,
}) {
  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const grossRevenue = validOrders.reduce((sum, o) => sum + (o.pricing?.totalPayable || 0), 0);
    const pendingOrders = orders.filter((o) =>
      ['Processing', 'Packed', 'Shipped'].includes(o.orderStatus)
    ).length;

    const totalUnits = products.reduce((sum, p) => sum + (p.stock || 0), 0);
    const inventoryRetailValue = products.reduce(
      (sum, p) => sum + (p.price || 0) * (p.stock || 0),
      0
    );
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5);
    const outOfStock = products.filter((p) => p.stock <= 0);
    const activePromos = promos.filter((pr) => pr.active).length;

    const categoryMap = new Map();
    products.forEach((p) => {
      const entry = categoryMap.get(p.category) || { name: p.category, skus: 0, units: 0 };
      entry.skus += 1;
      entry.units += p.stock || 0;
      categoryMap.set(p.category, entry);
    });
    const categories = Array.from(categoryMap.values()).sort((a, b) => b.skus - a.skus);

    return {
      grossRevenue,
      validOrderCount: validOrders.length,
      pendingOrders,
      totalUnits,
      inventoryRetailValue,
      lowStock,
      outOfStock,
      activePromos,
      categories,
    };
  }, [products, orders, promos]);

  const attentionProducts = useMemo(
    () =>
      [...stats.outOfStock, ...stats.lowStock]
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 6),
    [stats.outOfStock, stats.lowStock]
  );

  const maxCategorySkus = Math.max(1, ...stats.categories.map((c) => c.skus));

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-line p-5 space-y-3">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] uppercase tracking-editorial">Store Revenue</span>
            <IndianRupee className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-3xl text-ink tabular-nums">
              {formatINR(stats.grossRevenue)}
            </p>
            <p className="text-xs text-ink-secondary mt-1 tabular-nums">
              Across {stats.validOrderCount} active order{stats.validOrderCount === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('orders')}
          className="text-left bg-surface border border-line hover:border-ink-strong transition-colors p-5 space-y-3"
        >
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] uppercase tracking-editorial">Total Orders</span>
            <Package className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-3xl text-ink tabular-nums">{orders.length}</p>
            <p className="text-xs text-ink-secondary mt-1 tabular-nums">
              {stats.pendingOrders} awaiting delivery
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('products')}
          className="text-left bg-surface border border-line hover:border-ink-strong transition-colors p-5 space-y-3"
        >
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] uppercase tracking-editorial">Catalog &amp; Stock</span>
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-3xl text-ink tabular-nums">{products.length} SKUs</p>
            <p className="text-xs text-ink-secondary mt-1 tabular-nums">
              {stats.totalUnits} units · {formatINR(stats.inventoryRetailValue)} value
            </p>
          </div>
        </button>

        <div className="bg-surface border border-line p-5 space-y-3">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-[11px] uppercase tracking-editorial">Stock Alerts</span>
            <AlertTriangle
              className={`w-4 h-4 ${
                stats.outOfStock.length > 0 ? 'text-status-error' : 'text-accent'
              }`}
              aria-hidden="true"
            />
          </div>
          <div>
            <p className="font-display text-3xl text-ink tabular-nums">
              {stats.lowStock.length + stats.outOfStock.length}
            </p>
            <p className="text-xs text-ink-secondary mt-1 tabular-nums">
              {stats.outOfStock.length} sold out · {stats.lowStock.length} low (≤5)
            </p>
          </div>
        </div>
      </div>

      {/* Main Split: Stock Watchlist + Category Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Low Stock Watchlist */}
        <section className="lg:col-span-7 bg-surface border border-line">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-ink">Inventory Attention</h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                Garments sold out or running at 5 units or fewer.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('products')}
              className="text-xs uppercase tracking-editorial font-medium text-ink hover:text-accent underline underline-editorial inline-flex items-center gap-1"
            >
              Full Catalog
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {attentionProducts.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <Sparkles className="w-5 h-5 mx-auto text-status-success" aria-hidden="true" />
              <p className="text-sm font-medium text-ink">All garments are well-stocked</p>
              <p className="text-xs text-ink-secondary">
                Every active SKU currently holds more than 5 units in inventory.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {attentionProducts.map((item) => (
                <li
                  key={item.id}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="w-11 h-14 object-cover bg-subtle border border-line shrink-0"
                    />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onEditProduct(item)}
                        className="text-sm font-medium text-ink hover:underline underline-editorial truncate block text-left"
                      >
                        {item.name}
                      </button>
                      <p className="text-xs text-ink-muted">
                        {item.category} · {formatINR(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-1 text-[11px] uppercase tracking-editorial font-semibold tabular-nums ${
                        item.stock <= 0
                          ? 'bg-status-error-soft text-status-error'
                          : 'bg-accent-soft text-accent'
                      }`}
                    >
                      {item.stock <= 0 ? 'Sold Out' : `${item.stock} left`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onQuickRestock(item.id, item.stock + 10)}
                      className="px-2.5 py-1 border border-line-strong text-xs font-medium hover:bg-ink hover:text-canvas transition-colors"
                    >
                      +10 Units
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Category Mix + Quick Actions */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-surface border border-line p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-display text-xl text-ink">Category Mix</h2>
              <span className="text-xs text-ink-muted tabular-nums">
                {stats.categories.length} categories
              </span>
            </div>

            <ul className="space-y-3">
              {stats.categories.map((cat) => (
                <li key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{cat.name}</span>
                    <span className="text-ink-secondary tabular-nums">
                      {cat.skus} SKU{cat.skus === 1 ? '' : 's'} · {cat.units} units
                    </span>
                  </div>
                  <div className="h-2 bg-subtle overflow-hidden">
                    <div
                      className="h-full bg-ink transition-all duration-300"
                      style={{ width: `${Math.round((cat.skus / maxCategorySkus) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-surface border border-line p-5 space-y-3">
            <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink">
              Quick Studio Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onAddProduct}
                className="px-4 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium inline-flex items-center justify-center gap-1.5 hover:bg-ink/88 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Product
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('promos')}
                className="px-4 py-3 border border-line-strong text-xs uppercase tracking-editorial font-medium text-ink inline-flex items-center justify-center gap-1.5 hover:bg-subtle transition-colors"
              >
                <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                Promos ({stats.activePromos})
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Recent Orders Snapshot */}
      <section className="bg-surface border border-line">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-ink">Recent Customer Orders</h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Latest storefront checkouts synced from LocalStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="text-xs uppercase tracking-editorial font-medium text-ink hover:text-accent underline underline-editorial inline-flex items-center gap-1"
          >
            Manage Orders
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-secondary">
            No customer orders recorded yet. Place an order on the storefront or generate a sample
            order in the Orders tab.
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {orders.slice(0, 4).map((order) => (
              <li
                key={order.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-semibold text-ink tabular-nums">{order.id}</p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {order.address?.fullName} · {order.address?.city} ·{' '}
                    {formatOrderDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs uppercase tracking-editorial px-2.5 py-1 bg-subtle border border-line text-ink">
                    {order.orderStatus}
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatINR(order.pricing?.totalPayable)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
