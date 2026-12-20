import React, { useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';

export default function ProductGallery({ images, productName }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const activeImage = images[activeIndex] || images[0];

  const handleMouseMove = (e) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-3.5">
      {/* Thumbnails */}
      <div
        className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-visible shrink-0"
        role="tablist"
        aria-label="Product gallery views"
      >
        {images.map((img, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={`${img}-${idx}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`View image ${idx + 1} of ${images.length}`}
              onClick={() => {
                setActiveIndex(idx);
                setZoomed(false);
              }}
              className={`w-16 sm:w-20 aspect-[4/5] bg-subtle border transition-colors overflow-hidden shrink-0 ${
                isActive ? 'border-ink-strong ring-1 ring-ink-strong' : 'border-line hover:border-ink/60'
              }`}
            >
              <img
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                width={160}
                height={200}
                className="w-full h-full object-cover object-center"
              />
            </button>
          );
        })}
      </div>

      {/* Primary Image */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setZoomed(false)}
        className="relative flex-1 aspect-[4/5] bg-subtle border border-line overflow-hidden"
      >
        <img
          src={activeImage}
          alt={`${productName} view ${activeIndex + 1}`}
          fetchPriority="high"
          width={900}
          height={1125}
          onClick={() => setZoomed((z) => !z)}
          className={`w-full h-full object-cover object-center transition-transform duration-300 ${
            zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
          }`}
          style={
            zoomed
              ? { transformOrigin: `${origin.x}% ${origin.y}%` }
              : undefined
          }
        />

        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? 'Zoom out image' : 'Zoom in image'}
          className="absolute bottom-3 right-3 bg-surface/90 border border-line px-2.5 py-1.5 text-xs text-ink inline-flex items-center gap-1.5 hover:border-ink-strong transition-colors"
        >
          {zoomed ? (
            <>
              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </>
          ) : (
            <>
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              Zoom
            </>
          )}
        </button>
      </div>
    </div>
  );
}
