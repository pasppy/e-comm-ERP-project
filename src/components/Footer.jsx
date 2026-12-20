import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-ink text-canvas border-t border-line-strong mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="2"
                  width="20"
                  height="20"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <line
                  x1="9"
                  y1="2"
                  x2="9"
                  y2="22"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <line
                  x1="9"
                  y1="12"
                  x2="19"
                  y2="2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <line
                  x1="12.5"
                  y1="8.5"
                  x2="19.5"
                  y2="22"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              <span className="font-display text-lg tracking-[0.18em] uppercase">
                KORA
              </span>
            </div>
            <p className="text-sm text-white/75 max-w-sm leading-relaxed">
              Contemporary garments shaped by architectural proportion,
              breathable Indian &amp; European textiles, and quiet permanence.
              Designed in Kolkata.
            </p>
            <p className="text-xs text-white/55">
              Demo storefront using mock catalog &amp; LocalStorage persistence.
            </p>
          </div>

          {/* Shop Links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[11px] uppercase tracking-editorial text-white/60 font-medium">
              Collections
            </h3>
            <ul className="space-y-2 text-sm text-white/85">
              <li>
                <Link
                  to="/shop"
                  className="hover:text-white underline-editorial hover:underline"
                >
                  Shop All
                </Link>
              </li>
              <li>
                <Link
                  to="/category/mens-clothing"
                  className="hover:text-white underline-editorial hover:underline"
                >
                  Men&apos;s Clothing
                </Link>
              </li>
              <li>
                <Link
                  to="/category/womens-clothing"
                  className="hover:text-white underline-editorial hover:underline"
                >
                  Women&apos;s Clothing
                </Link>
              </li>
              <li>
                <Link
                  to="/category/jackets"
                  className="hover:text-white underline-editorial hover:underline"
                >
                  Outerwear &amp; Jackets
                </Link>
              </li>
              <li>
                <Link
                  to="/category/dresses"
                  className="hover:text-white underline-editorial hover:underline"
                >
                  Dresses
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[11px] uppercase tracking-editorial text-white/60 font-medium">
              Client Care
            </h3>
            <ul className="space-y-2 text-sm text-white/85">
              <li>
                <Link
                  to="/account"
                  className="hover:text-white underline-editorial hover:underline"
                >
                  Account Overview
                </Link>
              </li>
              <li>
                <Link
                  to="/account/orders"
                  className="hover:text-white underline-editorial hover:underline"
                >
                  Order History
                </Link>
              </li>
              <li>
                <Link
                  to="/account/addresses"
                  className="hover:text-white underline-editorial hover:underline"
                >
                  Saved Addresses
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="hover:text-white underline-editorial hover:underline"
                >
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-[11px] uppercase tracking-editorial text-white/60 font-medium">
              Flagship Studio
            </h3>
            <address className="not-italic text-sm text-white/80 space-y-1.5 leading-relaxed">
              <p></p>
              <p>Kolkata, West Bengal</p>
              <p className="pt-1">
                <a
                  href="mailto:studio@koraatelier.in"
                  className="hover:text-white underline underline-editorial"
                >
                  studio@koraatelier.in
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/55">
          <p>
            &copy; {new Date().getFullYear()} KORA Contemporary Clothing. All
            rights reserved.
          </p>
          <p>Complimentary shipping above ₹2,499 · 15-Day Easy Exchanges</p>
        </div>
      </div>
    </footer>
  );
}
