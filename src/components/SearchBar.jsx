import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { matchesSearchQuery } from '../utils/catalogFilter';
import SearchSuggestions from './SearchSuggestions';

export default function SearchBar({ onNavigate, className = '' }) {
  const { products } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    return products.filter((p) => matchesSearchQuery(p, query));
  }, [products, query]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setIsOpen(false);
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    if (onNavigate) onNavigate();
  };

  const handleSelectProduct = (slug) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/product/${slug}`);
    if (onNavigate) onNavigate();
  };

  const handleViewAll = () => {
    const trimmed = query.trim();
    setIsOpen(false);
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    if (onNavigate) onNavigate();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <search>
        <form onSubmit={handleSubmit} action="/search" method="GET" className="relative">
          <label htmlFor="nav-product-search" className="sr-only">
            Search clothing catalog
          </label>
          <Search
            className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="nav-product-search"
            name="q"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search shirts, linen, hoodies..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyhint="search"
            className="w-full h-10 pl-9 pr-8 bg-subtle/80 border border-line text-sm text-ink placeholder:text-ink-muted focus:bg-surface focus:border-ink-strong focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </form>
      </search>

      <SearchSuggestions
        query={query}
        suggestions={suggestions}
        visible={isOpen}
        onSelectProduct={handleSelectProduct}
        onViewAll={handleViewAll}
      />
    </div>
  );
}
