import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/categories';
import SearchBar from './SearchBar';

let supportsDisplayTransition;

function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

export default function Navbar() {
  const { cartCount } = useStore();
  const location = useLocation();
  const [catOpen, setCatOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const catRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    setCatOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let cancelled = false;

    if (mobileOpen) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      if (supportsTopLayerExit()) {
        dialog.close();
      } else {
        dialog.setAttribute('data-closing', '');
        const animations = dialog.getAnimations({ subtree: true });
        Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 400)),
        ]).then(() => {
          if (cancelled) return;
          dialog.removeAttribute('data-closing');
          if (dialog.open) {
            dialog.close();
          }
        });
      }
    }

    return () => {
      cancelled = true;
    };
  }, [mobileOpen]);

  const navLinkClass = ({ isActive }) =>
    `text-xs uppercase tracking-editorial font-medium transition-colors whitespace-nowrap ${
      isActive ? 'text-ink underline underline-editorial' : 'text-ink-secondary hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-sm border-b border-line">
      {/* Top subtle utility strip */}
      <div className="bg-ink text-canvas text-[11px] tracking-editorial uppercase py-1.5 px-4 text-center">
        Complimentary Pan-India Delivery on Orders Above ₹2,499 · Use Code KORA10 for 10% Off
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Mobile menu trigger + Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden p-2 -ml-2 text-ink hover:bg-subtle transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <Link
              to="/"
              className="flex items-center gap-2.5 text-ink group"
              aria-label="KORA Home"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect x="2" y="2" width="20" height="20" stroke="currentColor" strokeWidth="1.5" />
                <line x1="9" y1="2" x2="9" y2="22" stroke="currentColor" strokeWidth="1.5" />
                <line x1="9" y1="12" x2="19" y2="2" stroke="currentColor" strokeWidth="1.5" />
                <line x1="12.5" y1="8.5" x2="19.5" y2="22" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span className="font-display text-xl tracking-[0.18em] uppercase font-normal">
                KORA
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop All
            </NavLink>

            <div ref={catRef} className="relative">
              <button
                type="button"
                onClick={() => setCatOpen((o) => !o)}
                aria-expanded={catOpen}
                aria-haspopup="true"
                className="text-xs uppercase tracking-editorial font-medium text-ink-secondary hover:text-ink inline-flex items-center gap-1 transition-colors py-2"
              >
                Categories
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    catOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {catOpen && (
                <div className="absolute left-0 top-full mt-2 w-72 bg-surface border border-line-strong shadow-[0_18px_40px_rgba(18,18,16,0.12)] p-3 z-50">
                  <p className="text-[11px] uppercase tracking-editorial text-ink-muted px-2.5 py-1.5">
                    Browse Collections
                  </p>
                  <ul className="divide-y divide-line/60">
                    {CATEGORIES.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          to={`/category/${cat.slug}`}
                          onClick={() => setCatOpen(false)}
                          className="flex items-center justify-between px-2.5 py-2 text-sm text-ink hover:bg-subtle transition-colors"
                        >
                          <span>{cat.name}</span>
                          <span className="text-[11px] text-ink-muted">Explore</span>
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link
                        to="/category/dresses"
                        onClick={() => setCatOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 text-sm text-ink hover:bg-subtle transition-colors"
                      >
                        <span>Dresses</span>
                        <span className="text-[11px] text-ink-muted">Explore</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/category/jeans"
                        onClick={() => setCatOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 text-sm text-ink hover:bg-subtle transition-colors"
                      >
                        <span>Denim & Jeans</span>
                        <span className="text-[11px] text-ink-muted">Explore</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <NavLink to="/category/mens-clothing" className={navLinkClass}>
              Men
            </NavLink>
            <NavLink to="/category/womens-clothing" className={navLinkClass}>
              Women
            </NavLink>
          </nav>

          {/* Desktop Search + Account & Bag Icons */}
          <div className="flex items-center gap-3 sm:gap-4 flex-1 lg:flex-none justify-end">
            <SearchBar className="hidden md:block w-64 xl:w-72" />

            <Link
              to="/account"
              aria-label="Account and Order History"
              className="p-2 text-ink hover:bg-subtle transition-colors inline-flex items-center gap-1.5"
            >
              <User className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              <span className="hidden xl:inline text-xs uppercase tracking-editorial font-medium">
                Account
              </span>
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping Bag, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
              className="relative p-2 text-ink hover:bg-subtle transition-colors inline-flex items-center gap-1.5"
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              <span className="hidden xl:inline text-xs uppercase tracking-editorial font-medium">
                Bag
              </span>
              <span
                aria-hidden="true"
                className="min-w-[20px] h-5 px-1.5 bg-ink text-canvas text-[11px] font-medium tabular-nums inline-flex items-center justify-center"
              >
                {cartCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar below header */}
        <div className="md:hidden pb-3">
          <SearchBar />
        </div>
      </div>

      {/* Mobile Navigation Drawer using native <dialog> */}
      <dialog
        ref={dialogRef}
        id="mobile-nav-drawer"
        aria-label="Mobile navigation menu"
        onCancel={(e) => {
          e.preventDefault();
          setMobileOpen(false);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setMobileOpen(false);
        }}
        className="kora-drawer kora-nav-drawer"
      >
        <div className="kora-drawer-panel w-[min(22rem,86vw)] h-[100svh] bg-canvas border-r border-line-strong flex flex-col overflow-y-auto">
          <div className="flex items-center justify-between px-5 h-16 border-b border-line">
            <span className="font-display text-lg tracking-[0.18em] uppercase">KORA</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="p-2 -mr-2 text-ink hover:bg-subtle"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile navigation links" className="p-5 space-y-6 flex-1">
            <div className="space-y-1">
              <Link
                to="/"
                className="block py-2.5 text-sm font-medium uppercase tracking-editorial border-b border-line/60"
              >
                Home
              </Link>
              <Link
                to="/shop"
                className="block py-2.5 text-sm font-medium uppercase tracking-editorial border-b border-line/60"
              >
                Shop All Collection
              </Link>
              <Link
                to="/cart"
                className="flex items-center justify-between py-2.5 text-sm font-medium uppercase tracking-editorial border-b border-line/60"
              >
                <span>Shopping Bag</span>
                <span className="tabular-nums text-xs bg-ink text-canvas px-2 py-0.5">
                  {cartCount}
                </span>
              </Link>
              <Link
                to="/account"
                className="block py-2.5 text-sm font-medium uppercase tracking-editorial border-b border-line/60"
              >
                Account & Orders
              </Link>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-editorial text-ink-muted mb-2">
                Categories
              </p>
              <ul className="space-y-1.5">
                {CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/category/${cat.slug}`}
                      className="block py-1.5 text-sm text-ink-secondary hover:text-ink"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/category/sweatshirts"
                    className="block py-1.5 text-sm text-ink-secondary hover:text-ink"
                  >
                    Sweatshirts
                  </Link>
                </li>
                <li>
                  <Link
                    to="/category/jeans"
                    className="block py-1.5 text-sm text-ink-secondary hover:text-ink"
                  >
                    Jeans
                  </Link>
                </li>
                <li>
                  <Link
                    to="/category/womens-tops"
                    className="block py-1.5 text-sm text-ink-secondary hover:text-ink"
                  >
                    Women&apos;s Tops
                  </Link>
                </li>
                <li>
                  <Link
                    to="/category/dresses"
                    className="block py-1.5 text-sm text-ink-secondary hover:text-ink"
                  >
                    Dresses
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
