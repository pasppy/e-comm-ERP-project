import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, MapPin, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';
import AccountLayout from '../components/AccountLayout';
import OrderCard from '../components/OrderCard';

export default function AccountOverviewPage() {
  const { profile, updateProfile, orders, addresses, wishlist, products } = useStore();
  const { showToast } = useToast();
  const [editingProfile, setEditingProfile] = useState(false);
  const [form, setForm] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    preferredCity: profile.preferredCity,
  });

  const savedWishlistItems = products.filter((p) => wishlist.includes(p.id));
  const latestOrder = orders[0] || null;

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    updateProfile({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      preferredCity: form.preferredCity.trim(),
    });
    setEditingProfile(false);
    showToast({
      title: 'Profile Updated',
      description: 'Mock account details saved to LocalStorage.',
      variant: 'success',
    });
  };

  return (
    <AccountLayout
      title="Account Overview"
      subtitle="Manage your profile details, recent orders, and saved delivery addresses."
    >
      <div className="space-y-8">
        {/* Profile Card */}
        <section className="bg-surface border border-line p-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-line">
            <div>
              <p className="text-[11px] uppercase tracking-editorial text-accent font-medium">
                {profile.tier}
              </p>
              <h2 className="font-display text-2xl text-ink mt-1">{profile.name}</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Member since {profile.memberSince} · Demo Profile (No Login Required)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingProfile((v) => !v)}
              className="px-4 py-2 border border-line-strong text-xs uppercase tracking-editorial font-medium hover:bg-ink hover:text-canvas transition-colors"
            >
              {editingProfile ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {editingProfile ? (
            <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-medium text-ink mb-1">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full h-11 px-3.5 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="prof-email" className="block text-xs font-medium text-ink mb-1">
                  Email
                </label>
                <input
                  id="prof-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full h-11 px-3.5 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-xs font-medium text-ink mb-1">
                  Phone
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full h-11 px-3.5 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="prof-city" className="block text-xs font-medium text-ink mb-1">
                  Preferred City
                </label>
                <input
                  id="prof-city"
                  type="text"
                  value={form.preferredCity}
                  onChange={(e) => setForm({ ...form, preferredCity: e.target.value })}
                  className="w-full h-11 px-3.5 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
                >
                  Save Profile
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-editorial text-ink-muted">Email</dt>
                <dd className="text-ink mt-1">{profile.email}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-editorial text-ink-muted">Phone</dt>
                <dd className="text-ink mt-1 tabular-nums">{profile.phone}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-editorial text-ink-muted">Studio City</dt>
                <dd className="text-ink mt-1">{profile.preferredCity}</dd>
              </div>
            </dl>
          )}
        </section>

        {/* Quick Navigation Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/account/orders"
            className="bg-surface border border-line p-5 hover:border-ink-strong transition-colors flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between text-ink-muted">
              <span className="text-xs uppercase tracking-editorial">Total Orders</span>
              <Package className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-3xl text-ink tabular-nums">{orders.length}</span>
              <span className="text-xs text-ink underline underline-editorial inline-flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </span>
            </div>
          </Link>

          <Link
            to="/account/addresses"
            className="bg-surface border border-line p-5 hover:border-ink-strong transition-colors flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between text-ink-muted">
              <span className="text-xs uppercase tracking-editorial">Saved Addresses</span>
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-3xl text-ink tabular-nums">
                {addresses.length}
              </span>
              <span className="text-xs text-ink underline underline-editorial inline-flex items-center gap-1">
                Manage <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </span>
            </div>
          </Link>

          <div className="bg-surface border border-line p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between text-ink-muted">
              <span className="text-xs uppercase tracking-editorial">Wishlist Items</span>
              <Heart className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-3xl text-ink tabular-nums">
                {savedWishlistItems.length}
              </span>
              <Link
                to="/shop"
                className="text-xs text-ink underline underline-editorial inline-flex items-center gap-1"
              >
                Explore <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Most Recent Order */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-ink">Latest Order</h2>
            {orders.length > 0 && (
              <Link
                to="/account/orders"
                className="text-xs uppercase tracking-editorial font-medium underline underline-editorial hover:text-accent"
              >
                All Orders
              </Link>
            )}
          </div>

          {latestOrder ? (
            <OrderCard order={latestOrder} />
          ) : (
            <div className="bg-surface border border-line p-8 text-center space-y-3">
              <p className="text-sm text-ink-secondary">
                You haven&apos;t placed any orders yet.
              </p>
              <Link
                to="/shop"
                className="inline-block px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium"
              >
                Start Shopping
              </Link>
            </div>
          )}
        </section>

        {/* Saved Wishlist Preview */}
        {savedWishlistItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl text-ink">Saved Wishlist</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedWishlistItems.map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.slug}`}
                  className="bg-surface border border-line p-3 flex items-center gap-3 hover:border-ink-strong transition-colors"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    width={56}
                    height={70}
                    className="w-14 h-17 object-cover bg-subtle shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{p.name}</p>
                    <p className="text-xs text-ink-secondary tabular-nums mt-0.5">
                      {formatINR(p.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </AccountLayout>
  );
}
