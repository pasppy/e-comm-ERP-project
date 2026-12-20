import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Copy,
  Download,
  ExternalLink,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { ALL_PRODUCT_CATEGORIES } from '../../data/categories';
import { formatINR, getDiscountPercent } from '../../utils/formatters';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export default function AdminProductsTab({
  products,
  onAddProduct,
  onEditProduct,
  onDuplicateProduct,
  onDeleteProduct,
  onUpdateProduct,
  onBulkUpdate,
  onBulkDelete,
  onResetCatalog,
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [flagFilter, setFlagFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [selectedIds, setSelectedIds] = useState([]);

  const categoryOptions = useMemo(() => {
    const set = new Set([...ALL_PRODUCT_CATEGORIES, ...products.map((p) => p.category)]);
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q) {
        const hay = [p.id, p.name, p.category, p.gender, p.fabric, ...(p.keywords || [])]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (genderFilter !== 'all' && p.gender !== genderFilter) return false;
      if (stockFilter === 'in-stock' && p.stock <= 5) return false;
      if (stockFilter === 'low-stock' && (p.stock <= 0 || p.stock > 5)) return false;
      if (stockFilter === 'out-of-stock' && p.stock > 0) return false;
      if (flagFilter === 'featured' && !p.featured) return false;
      if (flagFilter === 'new' && !p.newArrival) return false;
      if (flagFilter === 'bestseller' && !p.bestSeller) return false;
      return true;
    });

    if (!sortConfig.key) return list;

    const factor = sortConfig.direction === 'ascending' ? 1 : -1;
    return [...list].sort((a, b) => {
      switch (sortConfig.key) {
        case 'price':
          return factor * (a.price - b.price);
        case 'stock':
          return factor * (a.stock - b.stock);
        case 'category':
          return factor * collator.compare(a.category, b.category);
        case 'name':
        default:
          return factor * collator.compare(a.name, b.name);
      }
    });
  }, [products, search, categoryFilter, genderFilter, stockFilter, flagFilter, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === 'ascending' ? 'descending' : 'ascending',
        };
      }
      return { key, direction: 'ascending' };
    });
  };

  const allFilteredSelected =
    filteredProducts.length > 0 && filteredProducts.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      const visibleSet = new Set(filteredProducts.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filteredProducts.map((p) => p.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Name',
      'Slug',
      'Category',
      'Gender',
      'Price_INR',
      'Original_MRP_INR',
      'Stock',
      'Sizes',
      'Featured',
      'NewArrival',
      'BestSeller',
    ];
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredProducts.map((p) =>
      [
        p.id,
        p.name,
        p.slug,
        p.category,
        p.gender,
        p.price,
        p.originalPrice,
        p.stock,
        (p.sizes || []).join('|'),
        p.featured ? 'Yes' : 'No',
        p.newArrival ? 'Yes' : 'No',
        p.bestSeller ? 'Yes' : 'No',
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kora-catalog-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />;
    }
    return sortConfig.direction === 'ascending' ? (
      <ArrowUp className="w-3.5 h-3.5 text-ink" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-ink" aria-hidden="true" />
    );
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-surface border border-line p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="admin-prod-search" className="sr-only">
              Search catalog products
            </label>
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="admin-prod-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by garment name, SKU, fabric, or tag..."
              className="w-full h-10 pl-9 pr-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="h-10 px-3.5 border border-line text-xs uppercase tracking-editorial font-medium text-ink hover:border-ink-strong inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={onResetCatalog}
              className="h-10 px-3.5 border border-line text-xs uppercase tracking-editorial font-medium text-ink-secondary hover:border-ink-strong hover:text-ink inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Seed
            </button>
            <button
              type="button"
              onClick={onAddProduct}
              className="h-10 px-4 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium inline-flex items-center gap-1.5 hover:bg-ink/88 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Product
            </button>
          </div>
        </div>

        {/* Filter Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-line/70">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 px-2.5 border border-line bg-canvas text-xs text-ink focus:border-ink-strong focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by gender"
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="h-9 px-2.5 border border-line bg-canvas text-xs text-ink focus:border-ink-strong focus:outline-none"
          >
            <option value="all">All Departments</option>
            <option value="Men">Men</option>
            <option value="Women">Women</option>
            <option value="Unisex">Unisex</option>
          </select>

          <select
            aria-label="Filter by stock status"
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="h-9 px-2.5 border border-line bg-canvas text-xs text-ink focus:border-ink-strong focus:outline-none"
          >
            <option value="all">All Stock Levels</option>
            <option value="in-stock">Healthy Stock (&gt;5)</option>
            <option value="low-stock">Low Stock (1–5)</option>
            <option value="out-of-stock">Out of Stock (0)</option>
          </select>

          <select
            aria-label="Filter by merchandising tag"
            value={flagFilter}
            onChange={(e) => setFlagFilter(e.target.value)}
            className="h-9 px-2.5 border border-line bg-canvas text-xs text-ink focus:border-ink-strong focus:outline-none"
          >
            <option value="all">All Merchandising Tags</option>
            <option value="featured">Featured Pieces</option>
            <option value="new">New Arrivals</option>
            <option value="bestseller">Best Sellers</option>
          </select>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-ink text-canvas px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs uppercase tracking-editorial font-medium tabular-nums">
            {selectedIds.length} garment{selectedIds.length === 1 ? '' : 's'} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onBulkUpdate(selectedIds, { featured: true });
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 border border-white/30 text-xs hover:bg-white/10 transition-colors"
            >
              Mark Featured
            </button>
            <button
              type="button"
              onClick={() => {
                onBulkUpdate(selectedIds, { newArrival: true });
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 border border-white/30 text-xs hover:bg-white/10 transition-colors"
            >
              Mark New Arrival
            </button>
            <button
              type="button"
              onClick={() => {
                onBulkUpdate(selectedIds, { stock: 0 });
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 border border-white/30 text-xs hover:bg-white/10 transition-colors"
            >
              Set Out of Stock
            </button>
            <button
              type="button"
              onClick={() => {
                onBulkDelete(selectedIds, () => setSelectedIds([]));
              }}
              className="px-3 py-1.5 bg-status-error text-white text-xs hover:bg-status-error/90 transition-colors"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Sortable Responsive Table */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="admin-catalog-caption"
        className="bg-surface border border-line overflow-x-auto"
      >
        <table className="w-full min-w-[920px] border-collapse text-left">
          <caption id="admin-catalog-caption" className="sr-only">
            KORA clothing catalog inventory table ({filteredProducts.length} garments)
          </caption>
          <thead className="bg-subtle border-b border-line text-[11px] uppercase tracking-editorial text-ink-muted">
            <tr>
              <th scope="col" className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all visible garments"
                  checked={allFilteredSelected}
                  onChange={toggleSelectAll}
                  className="accent-ink w-4 h-4 cursor-pointer"
                />
              </th>
              <th
                scope="col"
                aria-sort={sortConfig.key === 'name' ? sortConfig.direction : undefined}
                className="p-0"
              >
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort('name')}
                  className="w-full px-4 py-3 text-left font-medium inline-flex items-center gap-1.5 hover:text-ink transition-colors"
                >
                  Garment
                  {renderSortIcon('name')}
                </button>
              </th>
              <th
                scope="col"
                aria-sort={sortConfig.key === 'category' ? sortConfig.direction : undefined}
                className="p-0"
              >
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort('category')}
                  className="w-full px-4 py-3 text-left font-medium inline-flex items-center gap-1.5 hover:text-ink transition-colors"
                >
                  Category
                  {renderSortIcon('category')}
                </button>
              </th>
              <th
                scope="col"
                aria-sort={sortConfig.key === 'price' ? sortConfig.direction : undefined}
                className="p-0"
              >
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort('price')}
                  className="w-full px-4 py-3 text-left font-medium inline-flex items-center gap-1.5 hover:text-ink transition-colors"
                >
                  Price
                  {renderSortIcon('price')}
                </button>
              </th>
              <th
                scope="col"
                aria-sort={sortConfig.key === 'stock' ? sortConfig.direction : undefined}
                className="p-0"
              >
                <button
                  type="button"
                  aria-description="Sortable"
                  onClick={() => handleSort('stock')}
                  className="w-full px-4 py-3 text-left font-medium inline-flex items-center gap-1.5 hover:text-ink transition-colors"
                >
                  Inventory
                  {renderSortIcon('stock')}
                </button>
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Variants
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Merchandising
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line text-sm">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-ink-secondary">
                  No garments match your current filters. Try clearing filters or add a new garment.
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const discount = getDiscountPercent(product.price, product.originalPrice);
                const checked = selectedIds.includes(product.id);
                return (
                  <tr
                    key={product.id}
                    className={`hover:bg-subtle/45 transition-colors ${
                      checked ? 'bg-accent-soft/35' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5 align-middle">
                      <input
                        type="checkbox"
                        aria-label={`Select ${product.name}`}
                        checked={checked}
                        onChange={() => toggleSelectOne(product.id)}
                        className="accent-ink w-4 h-4 cursor-pointer"
                      />
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-11 h-14 object-cover bg-subtle border border-line shrink-0"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onEditProduct(product)}
                            className="font-medium text-ink hover:underline underline-editorial text-left block truncate max-w-[240px]"
                          >
                            {product.name}
                          </button>
                          <p className="text-[11px] text-ink-muted truncate max-w-[240px]">
                            {product.id} · {product.fabric}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <span className="text-ink block">{product.category}</span>
                      <span className="text-xs text-ink-muted">{product.gender}</span>
                    </td>

                    <td className="px-4 py-3.5 align-middle tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-ink block">
                        {formatINR(product.price)}
                      </span>
                      {discount > 0 && (
                        <span className="text-xs text-ink-muted">
                          <span className="line-through">{formatINR(product.originalPrice)}</span>{' '}
                          <span className="text-accent">-{discount}%</span>
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="inline-flex items-center border border-line bg-canvas">
                        <button
                          type="button"
                          aria-label={`Decrease stock for ${product.name}`}
                          onClick={() =>
                            onUpdateProduct(product.id, { stock: Math.max(0, product.stock - 1) })
                          }
                          className="w-7 h-7 flex items-center justify-center text-ink-secondary hover:bg-subtle hover:text-ink"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span
                          className={`min-w-[38px] px-1.5 text-center text-xs font-semibold tabular-nums ${
                            product.stock <= 0
                              ? 'text-status-error'
                              : product.stock <= 5
                                ? 'text-accent'
                                : 'text-ink'
                          }`}
                        >
                          {product.stock}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase stock for ${product.name}`}
                          onClick={() =>
                            onUpdateProduct(product.id, { stock: product.stock + 1 })
                          }
                          className="w-7 h-7 flex items-center justify-center text-ink-secondary hover:bg-subtle hover:text-ink"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1">
                          {(product.colors || []).slice(0, 4).map((c) => (
                            <span
                              key={c.name}
                              title={c.name}
                              className="w-3.5 h-3.5 rounded-full border border-ink/25"
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                          {product.colors?.length > 4 && (
                            <span className="text-[11px] text-ink-muted">
                              +{product.colors.length - 4}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-ink-muted tabular-nums">
                          {(product.sizes || []).join(', ')}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex flex-wrap gap-1">
                        {[
                          { key: 'featured', label: 'Featured' },
                          { key: 'newArrival', label: 'New' },
                          { key: 'bestSeller', label: 'Best' },
                        ].map((flag) => {
                          const active = Boolean(product[flag.key]);
                          return (
                            <button
                              key={flag.key}
                              type="button"
                              aria-pressed={active}
                              onClick={() =>
                                onUpdateProduct(product.id, { [flag.key]: !active })
                              }
                              className={`px-2 py-0.5 text-[10px] uppercase tracking-editorial border transition-colors ${
                                active
                                  ? 'bg-ink text-canvas border-ink'
                                  : 'bg-canvas text-ink-muted border-line hover:border-ink-strong hover:text-ink'
                              }`}
                            >
                              {flag.label}
                            </button>
                          );
                        })}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditProduct(product)}
                          title="Edit garment"
                          aria-label={`Edit ${product.name}`}
                          className="p-2 text-ink-secondary hover:text-ink hover:bg-subtle transition-colors"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateProduct(product)}
                          title="Duplicate garment"
                          aria-label={`Duplicate ${product.name}`}
                          className="p-2 text-ink-secondary hover:text-ink hover:bg-subtle transition-colors"
                        >
                          <Copy className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <Link
                          to={`/product/${product.slug}`}
                          title="View in storefront"
                          aria-label={`View ${product.name} in storefront`}
                          className="p-2 text-ink-secondary hover:text-ink hover:bg-subtle transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product)}
                          title="Delete garment"
                          aria-label={`Delete ${product.name}`}
                          className="p-2 text-ink-muted hover:text-status-error hover:bg-status-error-soft transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-ink-muted tabular-nums">
        Showing {filteredProducts.length} of {products.length} garments.
      </p>
    </div>
  );
}
