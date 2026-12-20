import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useStore } from "../context/StoreContext";
import HeroSection from "../components/HeroSection";
import CategoryGrid from "../components/CategoryGrid";
import ProductGrid from "../components/ProductGrid";

export default function HomePage() {
  const { products } = useStore();

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured).slice(0, 4),
    [products],
  );

  const newArrivals = useMemo(
    () => products.filter((p) => p.newArrival).slice(0, 4),
    [products],
  );

  const bestSellers = useMemo(
    () => products.filter((p) => p.bestSeller).slice(0, 4),
    [products],
  );

  return (
    <div>
      <HeroSection />

      <CategoryGrid />

      {/* Featured Products */}
      <section
        aria-labelledby="featured-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
          <div>
            <h2
              id="featured-heading"
              className="font-display text-2xl sm:text-3xl tracking-[-0.01em] text-ink"
            >
              Featured Pieces
            </h2>
            <p className="text-sm text-ink-secondary mt-1">
              Signature cuts and tactile fabrics defining this season&apos;s
              wardrobe.
            </p>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-editorial font-medium text-ink hover:text-accent inline-flex items-center gap-1 underline underline-editorial self-start sm:self-auto"
          >
            Shop All Featured
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8">
          <ProductGrid products={featuredProducts} columns={4} />
        </div>
      </section>

      {/* Seasonal Campaign / Capsule Banner */}
      <section
        aria-labelledby="capsule-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-line bg-surface overflow-hidden">
          <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[380px] min-w-0 bg-subtle overflow-hidden">
            <img
              src="/images/campaign-capsule.jpg"
              alt="Seasonal knitwear and tailored wool coat capsule"
              loading="lazy"
              width={1400}
              height={875}
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="lg:col-span-5 min-w-0 p-6 sm:p-10 lg:p-12 flex flex-col justify-between bg-subtle/40">
            <div>
              <p className="text-[11px] uppercase tracking-editorial text-accent font-medium">
                Autumn / Winter Capsule
              </p>
              <h2
                id="capsule-heading"
                className="mt-3 font-display text-3xl sm:text-4xl leading-tight text-ink"
              >
                Merino Knits &amp; Structured Layers
              </h2>
              <p className="mt-4 text-sm sm:text-base text-ink-secondary leading-relaxed">
                Designed for cooler mornings and layered evenings—pair 12-gauge
                Australian merino sweatshirts with water-repellent gabardine
                outerwear.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-line flex flex-wrap items-center gap-4">
              <Link
                to="/category/jackets"
                className="inline-flex items-center gap-2 bg-ink text-canvas px-6 py-3 text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
              >
                Shop Outerwear
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/category/sweatshirts"
                className="text-xs uppercase tracking-editorial font-medium text-ink underline underline-editorial hover:text-accent"
              >
                Explore Knitwear
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section
        aria-labelledby="new-arrivals-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
          <div>
            <h2
              id="new-arrivals-heading"
              className="font-display text-2xl sm:text-3xl tracking-[-0.01em] text-ink"
            >
              New Arrivals
            </h2>
            <p className="text-sm text-ink-secondary mt-1">
              Recent additions from our Kolkata &amp; Mumbai atelier studios.
            </p>
          </div>
          <Link
            to="/shop?sort=newest"
            className="text-xs uppercase tracking-editorial font-medium text-ink hover:text-accent inline-flex items-center gap-1 underline underline-editorial self-start sm:self-auto"
          >
            View New In
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8">
          <ProductGrid products={newArrivals} columns={4} />
        </div>
      </section>

      {/* Best Sellers */}
      <section
        aria-labelledby="best-sellers-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
          <div>
            <h2
              id="best-sellers-heading"
              className="font-display text-2xl sm:text-3xl tracking-[-0.01em] text-ink"
            >
              Client Favorites
            </h2>
            <p className="text-sm text-ink-secondary mt-1">
              Most-loved silhouettes verified across thousands of wears.
            </p>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-editorial font-medium text-ink hover:text-accent inline-flex items-center gap-1 underline underline-editorial self-start sm:self-auto"
          >
            Browse All
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8">
          <ProductGrid products={bestSellers} columns={4} />
        </div>
      </section>
    </div>
  );
}
