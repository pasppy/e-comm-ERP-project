import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function HeroSection() {
  return (
    <section
      aria-label="Autumn Winter Editorial Hero"
      className="relative border-b border-line overflow-hidden bg-subtle"
    >
      <div className="relative min-h-[460px] sm:min-h-[560px] lg:min-h-[640px] flex items-center">
        {/* Background Editorial Image */}
        <img
          src="/images/hero-editorial.jpg"
          alt="Models wearing KORA charcoal tailored blazer, linen trousers, and warm sand trench coat in studio daylight"
          fetchPriority="high"
          width={1600}
          height={900}
          className="absolute inset-0 w-full h-full object-cover object-[72%_20%] sm:object-center"
        />

        {/* Subtle directional scrim only on the left text region for crisp 4.5:1+ contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#FAF9F7]/95 via-[#FAF9F7]/78 to-transparent sm:via-[#FAF9F7]/55 lg:to-transparent"
        />

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-xl">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.06] tracking-[-0.02em] text-ink">
              Quiet tailoring for everyday form.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-ink-secondary max-w-md leading-relaxed">
              Architectural silhouettes crafted in Belgian flax, heavyweight Supima cotton, and
              tropical wool—built for effortless permanence.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2.5 bg-ink text-canvas px-7 py-3.5 text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
              >
                Shop Collection
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/category/jackets"
                className="inline-flex items-center gap-2 bg-surface/90 border border-line-strong text-ink px-6 py-3.5 text-xs uppercase tracking-editorial font-medium hover:bg-surface transition-colors"
              >
                Explore Outerwear
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
