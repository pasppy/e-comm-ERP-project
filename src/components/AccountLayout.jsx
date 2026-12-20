import React from 'react';
import { NavLink } from 'react-router-dom';
import { MapPin, Package, User } from 'lucide-react';

export default function AccountLayout({ title, subtitle, children }) {
  const linkCls = ({ isActive }) =>
    `flex items-center gap-2.5 px-4 py-3 text-xs uppercase tracking-editorial font-medium border transition-colors ${
      isActive
        ? 'bg-ink text-canvas border-ink'
        : 'bg-surface text-ink-secondary border-line hover:border-ink-strong hover:text-ink'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="pb-6 border-b border-line">
        <h1 className="font-display text-3xl sm:text-4xl text-ink">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-ink-secondary">{subtitle}</p>}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <nav aria-label="Account navigation" className="lg:col-span-3 flex flex-col gap-2">
          <NavLink to="/account" end className={linkCls}>
            <User className="w-4 h-4" aria-hidden="true" />
            <span>Overview</span>
          </NavLink>
          <NavLink to="/account/orders" className={linkCls}>
            <Package className="w-4 h-4" aria-hidden="true" />
            <span>Order History</span>
          </NavLink>
          <NavLink to="/account/addresses" className={linkCls}>
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>Saved Addresses</span>
          </NavLink>
        </nav>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
