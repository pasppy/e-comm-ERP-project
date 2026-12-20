import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ExternalLink,
  LayoutDashboard,
  Package,
  Shirt,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminProductsTab from '../components/admin/AdminProductsTab';
import AdminOrdersTab from '../components/admin/AdminOrdersTab';
import AdminPromosTab from '../components/admin/AdminPromosTab';
import AdminProductModal from '../components/admin/AdminProductModal';
import AdminConfirmDialog from '../components/admin/AdminConfirmDialog';

const VALID_TABS = ['overview', 'products', 'orders', 'promos'];

export default function AdminPage() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    bulkUpdateProducts,
    bulkDeleteProducts,
    resetProductsToDefault,
    orders,
    updateOrderStatus,
    createSampleOrder,
    promos,
    addPromo,
    togglePromoActive,
    deletePromo,
  } = useStore();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const activeTab = VALID_TABS.includes(tabParam) ? tabParam : 'products';

  const [editorState, setEditorState] = useState({ open: false, product: null });
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    variant: 'danger',
    onConfirm: () => {},
  });

  const setTab = (tab) => {
    setSearchParams({ tab }, { replace: true });
  };

  const tabs = useMemo(
    () => [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'products', label: `Catalog (${products.length})`, icon: Shirt },
      { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
      { id: 'promos', label: `Promotions (${promos.length})`, icon: Tag },
    ],
    [products.length, orders.length, promos.length]
  );

  const openAddModal = () => setEditorState({ open: true, product: null });
  const openEditModal = (product) => setEditorState({ open: true, product });
  const closeEditorModal = () => setEditorState({ open: false, product: null });

  const handleSaveProduct = (payload) => {
    if (editorState.product) {
      updateProduct(editorState.product.id, payload);
      showToast({
        title: 'Garment Updated',
        description: `${payload.name} changes are live in the storefront.`,
        variant: 'success',
      });
    } else {
      addProduct(payload);
      showToast({
        title: 'Garment Published',
        description: `${payload.name} added to the KORA catalog.`,
        variant: 'success',
      });
    }
  };

  const handleDuplicate = (product) => {
    duplicateProduct(product.id);
    showToast({
      title: 'Garment Duplicated',
      description: `Created a copy of ${product.name}.`,
      variant: 'info',
    });
  };

  const handleDeleteRequest = (product) => {
    setConfirmState({
      open: true,
      title: 'Delete Garment?',
      description: `Remove "${product.name}" from the catalog? Any matching items in customer bags or wishlists will also be cleared.`,
      confirmLabel: 'Delete Garment',
      variant: 'danger',
      onConfirm: () => {
        deleteProduct(product.id);
        showToast({
          title: 'Garment Deleted',
          description: product.name,
          variant: 'info',
        });
      },
    });
  };

  const handleBulkUpdate = (ids, updates) => {
    bulkUpdateProducts(ids, updates);
    showToast({
      title: 'Catalog Updated',
      description: `Updated ${ids.length} selected garment${ids.length === 1 ? '' : 's'}.`,
      variant: 'success',
    });
  };

  const handleBulkDeleteRequest = (ids, clearSelection) => {
    setConfirmState({
      open: true,
      title: `Delete ${ids.length} Garments?`,
      description:
        'This removes the selected garments from the live catalog and clears them from active bags.',
      confirmLabel: 'Delete Selected',
      variant: 'danger',
      onConfirm: () => {
        bulkDeleteProducts(ids);
        clearSelection();
        showToast({
          title: 'Selected Garments Deleted',
          description: `${ids.length} items removed from catalog.`,
          variant: 'info',
        });
      },
    });
  };

  const handleResetCatalogRequest = () => {
    setConfirmState({
      open: true,
      title: 'Reset Catalog to Seed Data?',
      description:
        'This restores the default 26 KORA garments and discards any custom added or edited products.',
      confirmLabel: 'Reset Catalog',
      variant: 'warning',
      onConfirm: () => {
        resetProductsToDefault();
        showToast({
          title: 'Catalog Restored',
          description: 'Default KORA clothing collection has been restored.',
          variant: 'info',
        });
      },
    });
  };

  const handleQuickRestock = (productId, nextStock) => {
    updateProduct(productId, { stock: nextStock });
    showToast({
      title: 'Inventory Replenished',
      description: `Updated stock to ${nextStock} units.`,
      variant: 'success',
    });
  };

  const handleUpdateOrderStatus = (orderId, updates) => {
    updateOrderStatus(orderId, updates);
    showToast({
      title: 'Order Updated',
      description: `${orderId} saved.`,
      variant: 'success',
    });
  };

  const handleCreateSampleOrder = () => {
    const created = createSampleOrder();
    if (created) {
      showToast({
        title: 'Sample Order Created',
        description: `${created.id} added for testing fulfillment.`,
        variant: 'info',
      });
    }
  };

  const handleAddPromo = (input) => {
    const res = addPromo(input);
    if (res.ok) {
      showToast({
        title: 'Promo Code Added',
        description: `${res.promo.code} is now active at checkout.`,
        variant: 'success',
      });
    }
    return res;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-line flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-editorial text-accent font-medium">
            KORA Atelier Operations
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-ink mt-1">
            Store Admin Studio
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Add garments, manage inventory levels, fulfill orders, and configure promotional codes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/shop"
            className="px-4 py-2.5 border border-line-strong text-xs uppercase tracking-editorial font-medium text-ink hover:bg-subtle inline-flex items-center gap-1.5 transition-colors"
          >
            View Storefront
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav
        aria-label="Admin workspace sections"
        className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-line"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`px-4 py-2.5 text-xs uppercase tracking-editorial font-medium inline-flex items-center gap-2 border-b-2 -mb-[5px] whitespace-nowrap transition-colors ${
                active
                  ? 'border-ink text-ink bg-surface'
                  : 'border-transparent text-ink-secondary hover:text-ink'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Active Workspace Panel */}
      {activeTab === 'overview' && (
        <AdminOverviewTab
          products={products}
          orders={orders}
          promos={promos}
          onAddProduct={openAddModal}
          onEditProduct={openEditModal}
          onQuickRestock={handleQuickRestock}
          onNavigateTab={setTab}
        />
      )}

      {activeTab === 'products' && (
        <AdminProductsTab
          products={products}
          onAddProduct={openAddModal}
          onEditProduct={openEditModal}
          onDuplicateProduct={handleDuplicate}
          onDeleteProduct={handleDeleteRequest}
          onUpdateProduct={updateProduct}
          onBulkUpdate={handleBulkUpdate}
          onBulkDelete={handleBulkDeleteRequest}
          onResetCatalog={handleResetCatalogRequest}
        />
      )}

      {activeTab === 'orders' && (
        <AdminOrdersTab
          orders={orders}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onCreateSampleOrder={handleCreateSampleOrder}
        />
      )}

      {activeTab === 'promos' && (
        <AdminPromosTab
          promos={promos}
          onAddPromo={handleAddPromo}
          onTogglePromo={togglePromoActive}
          onDeletePromo={(id) => {
            deletePromo(id);
            showToast({ title: 'Promo Deleted', variant: 'info' });
          }}
        />
      )}

      {/* Product Add / Edit Modal */}
      <AdminProductModal
        open={editorState.open}
        product={editorState.product}
        onSave={handleSaveProduct}
        onClose={closeEditorModal}
      />

      {/* Destructive / Reset Confirmation Modal */}
      <AdminConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        variant={confirmState.variant}
        onConfirm={confirmState.onConfirm}
        onClose={() => setConfirmState((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
