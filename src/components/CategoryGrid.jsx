import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '../data/categories';

export default function CategoryGrid() {
  return (
    <section
      aria-labelledby="categories-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
        <div>
          <h2
            id="categories-heading"
            className="font-display text-2xl sm:text-3xl tracking-[-0.01em] text-ink"
          >
            Shop by Category
          </h2>
          <p className="text-sm text-ink-secondary mt-1">
            Curated wardrobe foundations across menswear, womenswear, and seasonal staples.
          </p>
        </div>
        <Link
          to="/shop"
          className="text-xs uppercase tracking-editorial font-medium text-ink hover:text-accent inline-flex items-center gap-1 underline underline-editorial self-start sm:self-auto"
        >
          View Full Catalog
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Responsive 7-category architectural grid: 2 primary gender cards + 5 garment category cards */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {CATEGORIES.map((category, idx) => {
          const isWide = idx === 0;
          return (
            <Link
              key={category.id}
              to={`/category/${category.slug}`}
              className={`group relative block min-w-0 border border-line bg-surface overflow-hidden ${
                isWide ? 'col-span-2 sm:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div
                className={`relative overflow-hidden bg-subtle ${
                  isWide ? 'aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10]' : 'aspect-[4/5]'
                }`}
              >
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  width={900}
                  height={1125}
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#121210]/70 via-[#121210]/15 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between text-canvas">
                  <div>
                    <h3 className="font-display text-lg sm:text-xl leading-tight">
                      {category.name}
                    </h3>
                    <p className="text-xs text-white/80 mt-0.5 hidden sm:block">
                      {category.subtitle}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 border border-white/40 flex items-center justify-center bg-ink/30 backdrop-blur-xs group-hover:bg-canvas group-hover:text-ink transition-colors shrink-0"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
