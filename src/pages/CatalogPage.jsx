import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORY_SLUG_MAP } from '../data/categories';
import {
  extractAvailableFilterValues,
  filterAndSortProducts,
  SORT_OPTIONS,
} from '../utils/catalogFilter';
import ProductFilters from '../components/ProductFilters';
import ProductGrid from '../components/ProductGrid';
import ActiveFilterTags from '../components/ActiveFilterTags';

export default function CatalogPage({ mode = 'shop' }) {
  const { products } = useStore();
  const { category: categoryParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlQuery = searchParams.get('q') || '';
  const urlSort = searchParams.get('sort') || 'featured';
  const [searchInput, setSearchInput] = useState(urlQuery);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const filterDialogRef = useRef(null);

  const categoryConfig = useMemo(() => {
    if (mode !== 'category' || !categoryParam) return null;
    return CATEGORY_SLUG_MAP[categoryParam.toLowerCase()] || { label: categoryParam };
  }, [mode, categoryParam]);

  const [filters, setFilters] = useState(() => ({
    query: urlQuery,
    categories: categoryConfig?.category ? [categoryConfig.category] : [],
    genders: categoryConfig?.gender ? [categoryConfig.gender] : [],
    priceRangeId: 'all',
    sizes: [],
    colors: [],
    availability: 'all',
    sortBy: SORT_OPTIONS.some((o) => o.id === urlSort) ? urlSort : 'featured',
  }));

  // Sync when route/query changes
  useEffect(() => {
    setSearchInput(urlQuery);
    setFilters((prev) => ({
      ...prev,
      query: urlQuery,
      categories: categoryConfig?.category ? [categoryConfig.category] : [],
      genders: categoryConfig?.gender ? [categoryConfig.gender] : [],
      sortBy: SORT_OPTIONS.some((o) => o.id === urlSort) ? urlSort : prev.sortBy,
    }));
  }, [urlQuery, urlSort, categoryConfig]);

  // Mobile filter dialog toggle
  useEffect(() => {
    const dialog = filterDialogRef.current;
    if (!dialog) return;
    if (mobileFilterOpen && !dialog.open) dialog.showModal();
    else if (!mobileFilterOpen && dialog.open) dialog.close();
  }, [mobileFilterOpen]);

  const availableValues = useMemo(
    () => extractAvailableFilterValues(products),
    [products]
  );

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, filters),
    [products, filters]
  );

  const handleClearAll = () => {
    setFilters({
      query: '',
      categories: categoryConfig?.category ? [categoryConfig.category] : [],
      genders: categoryConfig?.gender ? [categoryConfig.gender] : [],
      priceRangeId: 'all',
      sizes: [],
      colors: [],
      availability: 'all',
      sortBy: 'featured',
    });
    if (mode === 'search') {
      setSearchInput('');
      setSearchParams({});
    }
  };

  const handleClearQuery = () => {
    setSearchInput('');
    setFilters((prev) => ({ ...prev, query: '' }));
    if (searchParams.has('q')) {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      setSearchParams(next);
    }
  };

  const handleSearchPageSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    setFilters((prev) => ({ ...prev, query: trimmed }));
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const pageTitle =
    mode === 'search'
      ? filters.query
        ? `Search: "${filters.query}"`
        : 'Search Catalog'
      : mode === 'category' && categoryConfig
        ? categoryConfig.label
        : 'All Collection';

  const pageSubtitle =
    mode === 'search'
      ? 'Explore garments matching your query with live category, size, and price refinement.'
      : mode === 'category'
        ? `Curated selection in ${categoryConfig?.label || 'category'}.`
        : 'Complete KORA wardrobe across menswear, womenswear, and unisex essentials.';

  const hideCategoryFilter = Boolean(categoryConfig?.category);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-ink-muted mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-ink">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        {mode === 'category' ? (
          <>
            <Link to="/shop" className="hover:text-ink">
              Shop
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{pageTitle}</span>
          </>
        ) : (
          <span className="text-ink">{pageTitle}</span>
        )}
      </nav>

      {/* Page Header */}
      <div className="pb-6 border-b border-line flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-[-0.01em] text-ink">
            {pageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">{pageSubtitle}</p>
        </div>

        {/* Dedicated inline search bar when on /search */}
        {mode === 'search' && (
          <search className="w-full lg:w-96">
            <form onSubmit={handleSearchPageSubmit} className="flex gap-2">
              <label htmlFor="search-page-input" className="sr-only">
                Search catalog
              </label>
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="search-page-input"
                  type="search"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setFilters((prev) => ({ ...prev, query: e.target.value }));
                  }}
                  placeholder="Search garment, fabric, color..."
                  className="w-full h-11 pl-9 pr-3 bg-surface border border-line-strong text-sm focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-5 h-11 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
              >
                Search
              </button>
            </form>
          </search>
        )}
      </div>

      {/* Controls Bar (Count, Mobile Filter Trigger, Sort) */}
      <div className="py-4 border-b border-line flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-line-strong bg-surface text-xs uppercase tracking-editorial font-medium text-ink"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Filters
          </button>
          <p className="text-xs sm:text-sm text-ink-secondary tabular-nums">
            Showing <span className="font-semibold text-ink">{filteredProducts.length}</span>{' '}
            {filteredProducts.length === 1 ? 'garment' : 'garments'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <label
            htmlFor="catalog-sort"
            className="text-xs uppercase tracking-editorial text-ink-muted"
          >
            Sort:
          </label>
          <select
            id="catalog-sort"
            value={filters.sortBy}
            onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value }))}
            className="h-9 px-3 bg-surface border border-line text-xs sm:text-sm text-ink focus:border-ink-strong focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filter Tags */}
      <ActiveFilterTags
        filters={filters}
        onChange={setFilters}
        onClearAll={handleClearAll}
        onClearQuery={handleClearQuery}
        hideCategoryFilter={hideCategoryFilter}
      />

      {/* Main Content Layout: Desktop Sidebar + Product Grid */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="hidden lg:block lg:col-span-3 sticky top-28">
          <ProductFilters
            availableValues={availableValues}
            filters={filters}
            onChange={setFilters}
            onClearAll={handleClearAll}
            hideCategoryFilter={hideCategoryFilter}
          />
        </div>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="border border-line bg-surface p-10 sm:p-16 text-center">
              <h2 className="font-display text-2xl text-ink">No matching garments found</h2>
              <p className="mt-2 text-sm text-ink-secondary max-w-md mx-auto">
                No pieces matched your current search or filter criteria. Try removing a filter
                or exploring the full collection.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
                >
                  Reset All Filters
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="px-6 py-3 border border-line-strong text-xs uppercase tracking-editorial font-medium text-ink hover:bg-subtle transition-colors"
                >
                  Browse Full Shop
                </button>
              </div>
            </div>
          ) : (
            <ProductGrid products={filteredProducts} columns={3} />
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <dialog
        ref={filterDialogRef}
        aria-label="Filter garments"
        onCancel={(e) => {
          e.preventDefault();
          setMobileFilterOpen(false);
        }}
        onClick={(e) => {
          if (e.target === filterDialogRef.current) setMobileFilterOpen(false);
        }}
        className="kora-drawer"
      >
        <div className="w-[min(23rem,90vw)] h-[100svh] bg-canvas border-r border-line-strong flex flex-col">
          <div className="flex items-center justify-between px-5 h-14 border-b border-line shrink-0">
            <span className="text-xs uppercase tracking-editorial font-semibold">Filters</span>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              aria-label="Close filters"
              className="p-2 -mr-2 text-ink hover:bg-subtle"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          <div className="p-5 overflow-y-auto flex-1">
            <ProductFilters
              availableValues={availableValues}
              filters={filters}
              onChange={setFilters}
              onClearAll={handleClearAll}
              hideCategoryFilter={hideCategoryFilter}
            />
          </div>
          <div className="p-4 border-t border-line bg-surface shrink-0">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
            >
              View {filteredProducts.length} Results
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
