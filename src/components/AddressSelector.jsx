import React, { useState } from 'react';
import { Edit2, MapPin, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import AddressForm from './AddressForm';

export default function AddressSelector({ selectable = true }) {
  const {
    addresses,
    selectedAddressId,
    selectAddress,
    addAddress,
    updateAddress,
    deleteAddress,
  } = useStore();
  const { showToast } = useToast();

  const [mode, setMode] = useState('list'); // 'list' | 'add' | 'edit'
  const [editingAddress, setEditingAddress] = useState(null);

  const handleSaveNew = (data) => {
    addAddress(data);
    setMode('list');
    showToast({
      title: 'Address Saved',
      description: `${data.fullName} · ${data.city} (${data.pinCode})`,
      variant: 'success',
    });
  };

  const handleSaveEdit = (data) => {
    if (!editingAddress) return;
    updateAddress(editingAddress.id, data);
    setEditingAddress(null);
    setMode('list');
    showToast({
      title: 'Address Updated',
      description: `${data.city} (${data.pinCode})`,
      variant: 'success',
    });
  };

  const handleDelete = (addr) => {
    deleteAddress(addr.id);
    showToast({
      title: 'Address Removed',
      description: `${addr.house}, ${addr.city}`,
      variant: 'info',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl sm:text-2xl text-ink">
          {mode === 'add'
            ? 'Add New Delivery Address'
            : mode === 'edit'
              ? 'Edit Delivery Address'
              : selectable
                ? 'Select Delivery Address'
                : 'Saved Delivery Addresses'}
        </h2>

        {mode === 'list' && (
          <button
            type="button"
            onClick={() => {
              setEditingAddress(null);
              setMode('add');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-line-strong bg-surface text-xs uppercase tracking-editorial font-medium text-ink hover:bg-ink hover:text-canvas transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add New Address
          </button>
        )}
      </div>

      {mode === 'add' && (
        <div className="bg-surface border border-line p-6">
          <AddressForm
            onSave={handleSaveNew}
            onCancel={addresses.length > 0 ? () => setMode('list') : undefined}
            submitLabel="Save & Use Address"
          />
        </div>
      )}

      {mode === 'edit' && editingAddress && (
        <div className="bg-surface border border-line p-6">
          <AddressForm
            initialData={editingAddress}
            onSave={handleSaveEdit}
            onCancel={() => {
              setEditingAddress(null);
              setMode('list');
            }}
            submitLabel="Update Address"
          />
        </div>
      )}

      {mode === 'list' && (
        <>
          {addresses.length === 0 ? (
            <div className="bg-surface border border-line p-8 text-center space-y-4">
              <MapPin className="w-6 h-6 mx-auto text-ink-muted" aria-hidden="true" />
              <p className="text-sm text-ink-secondary">
                No delivery addresses saved yet. Add an address to continue.
              </p>
              <button
                type="button"
                onClick={() => setMode('add')}
                className="px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
              >
                Add Delivery Address
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {addresses.map((addr) => {
                const isSelected = selectable && addr.id === selectedAddressId;
                return (
                  <div
                    key={addr.id}
                    className={`border p-5 bg-surface transition-colors ${
                      isSelected
                        ? 'border-ink-strong ring-1 ring-ink-strong'
                        : 'border-line hover:border-ink/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <label className="flex items-start gap-3.5 cursor-pointer flex-1">
                        {selectable && (
                          <input
                            type="radio"
                            name="selectedAddress"
                            checked={isSelected}
                            onChange={() => selectAddress(addr.id)}
                            className="mt-1 w-4 h-4 accent-ink shrink-0"
                          />
                        )}
                        <div className="space-y-1 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-ink">{addr.fullName}</span>
                            {addr.isDefault && (
                              <span className="text-[10px] uppercase tracking-editorial px-2 py-0.5 bg-subtle border border-line text-ink-secondary">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-ink-secondary">
                            {addr.house}, {addr.street}
                          </p>
                          <p className="text-ink-secondary tabular-nums">
                            {addr.city}, {addr.state} — {addr.pinCode}
                          </p>
                          <p className="text-xs text-ink-muted tabular-nums">
                            Mobile: +91 {addr.mobile}
                          </p>
                          {addr.instructions && (
                            <p className="text-xs text-ink-secondary pt-1 italic">
                              Note: {addr.instructions}
                            </p>
                          )}
                        </div>
                      </label>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAddress(addr);
                            setMode('edit');
                          }}
                          aria-label={`Edit address for ${addr.fullName}`}
                          className="p-2 text-ink-secondary hover:text-ink hover:bg-subtle transition-colors"
                        >
                          <Edit2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(addr)}
                          aria-label={`Remove address for ${addr.fullName}`}
                          className="p-2 text-ink-secondary hover:text-status-error hover:bg-status-error-soft transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
