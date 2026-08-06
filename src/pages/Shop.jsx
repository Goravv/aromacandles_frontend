import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import ProductCard from '../components/ProductCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import { api } from '../api.js';

const TYPES = [
  ['', 'All types'],
  ['scented_jar', 'Scented jar'],
  ['pillar', 'Pillar'],
  ['wax_melt', 'Wax melts'],
  ['soy', 'Soy'],
  ['tea_light', 'Tea lights'],
  ['wax_sachet', 'Wax sachets'],
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || params.get('search') || '');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const page = Number(params.get('page')) || 1;
  const sort = params.get('sort') || 'newest';
  const type = params.get('type') || '';
  const scent = params.get('scent') || '';
  const occasion = params.get('occasion') || '';
  const size = params.get('size') || '';
  const collection = params.get('collection') || '';

  const handleCartUpdate = () => {
    window.dispatchEvent(new CustomEvent('cartUpdated'));
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = new URLSearchParams();
        qs.set('page', String(page));
        qs.set('limit', '12');
        qs.set('sort', sort);
        if (type) qs.set('type', type);
        if (q) qs.set('q', q);
        if (scent) qs.set('scent', scent);
        if (occasion) qs.set('occasion', occasion);
        if (size) qs.set('size', size);
        if (collection) qs.set('collection', collection);
        const data = await api(`/products?${qs.toString()}`);
        if (!cancelled) {
          setProducts(data.products || []);
          setTotal(data.total || 0);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
          setTotal(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page, sort, type, q, scent, occasion, size, collection]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api('/categories');
        if (!cancelled) setCategories(data.categories || []);
      } catch {
        if (!cancelled) setCategories([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const byType = useMemo(() => {
    const m = { scent: [], occasion: [], size: [], collection: [] };
    for (const c of categories) {
      if (m[c.type]) m[c.type].push(c);
    }
    return m;
  }, [categories]);

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setParams(next);
  }

  function clearFilters() {
    setParams(new URLSearchParams());
    setQ('');
  }

  const hasActiveFilters = type || scent || occasion || size || collection || q;

  if (loading && !products.length) {
    return (
      <Layout>
        <SEO title="Shop" />
        <div className="container section">
          <div className="skeleton-grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Shop all candles" path="/shop" />

      {/* Page Header */}
      <div className="container section">
        <SectionHeader
          title="Shop All Candles"
          subtitle="Browse Our Collection"
          description={`Discover ${total} hand-poured candles for every mood and occasion`}
          align="left"
        />
      </div>

      {/* Search & Sort Bar */}
      <div className="container shop-controls">
        <form
          className="search-form"
          onSubmit={(e) => {
            e.preventDefault();
            updateParam('q', q);
          }}
        >
          <input
            type="search"
            placeholder="Search candles…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search products"
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        <div className="sort-control">
          <label htmlFor="sort">Sort by:</label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => {
              updateParam('sort', e.target.value);
            }}
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn-outline filter-toggle"
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          aria-label="Toggle filters"
        >
          🔍 Filters {hasActiveFilters && <span className="filter-badge">•</span>}
        </button>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="container">
          <div className="active-filters">
            {q && (
              <span className="filter-tag">
                Search: {q}
                <button onClick={() => setQ('')} aria-label="Clear search">
                  ✕
                </button>
              </span>
            )}
            {type && (
              <span className="filter-tag">
                {TYPES.find((t) => t[0] === type)?.[1]}
                <button onClick={() => updateParam('type', '')} aria-label="Clear type filter">
                  ✕
                </button>
              </span>
            )}
            {scent && (
              <span className="filter-tag">
                Scent: {byType.scent.find((c) => c.slug === scent)?.name}
                <button onClick={() => updateParam('scent', '')} aria-label="Clear scent filter">
                  ✕
                </button>
              </span>
            )}
            {occasion && (
              <span className="filter-tag">
                Occasion: {byType.occasion.find((c) => c.slug === occasion)?.name}
                <button onClick={() => updateParam('occasion', '')} aria-label="Clear occasion filter">
                  ✕
                </button>
              </span>
            )}
            {size && (
              <span className="filter-tag">
                Size: {byType.size.find((c) => c.slug === size)?.name}
                <button onClick={() => updateParam('size', '')} aria-label="Clear size filter">
                  ✕
                </button>
              </span>
            )}
            {collection && (
              <span className="filter-tag">
                Collection: {byType.collection.find((c) => c.slug === collection)?.name}
                <button onClick={() => updateParam('collection', '')} aria-label="Clear collection filter">
                  ✕
                </button>
              </span>
            )}
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
              Clear all
            </button>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="container">
        <div className="shop-layout">
          {/* Sidebar Filters */}
          <aside className={`filters ${showMobileFilters ? 'mobile-open' : ''}`}>
            <button
              type="button"
              className="filters-close"
              onClick={() => setShowMobileFilters(false)}
              aria-label="Close filters"
            >
              ✕
            </button>

            <div className="filter-group">
              <h4 className="filter-title">Product Type</h4>
              <div className="filter-options">
                {TYPES.map(([v, l]) => (
                  <button
                    key={v || 'all'}
                    className={`filter-option ${type === v ? 'active' : ''}`}
                    onClick={() => updateParam('type', v)}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {byType.scent.length > 0 && (
              <div className="filter-group">
                <h4 className="filter-title">Scent Family</h4>
                <div className="filter-options">
                  <button
                    className={`filter-option ${!scent ? 'active' : ''}`}
                    onClick={() => updateParam('scent', '')}
                  >
                    All
                  </button>
                  {byType.scent.map((c) => (
                    <button
                      key={c.id}
                      className={`filter-option ${scent === c.slug ? 'active' : ''}`}
                      onClick={() => updateParam('scent', c.slug)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {byType.occasion.length > 0 && (
              <div className="filter-group">
                <h4 className="filter-title">Occasion</h4>
                <div className="filter-options">
                  <button
                    className={`filter-option ${!occasion ? 'active' : ''}`}
                    onClick={() => updateParam('occasion', '')}
                  >
                    All
                  </button>
                  {byType.occasion.map((c) => (
                    <button
                      key={c.id}
                      className={`filter-option ${occasion === c.slug ? 'active' : ''}`}
                      onClick={() => updateParam('occasion', c.slug)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {byType.size.length > 0 && (
              <div className="filter-group">
                <h4 className="filter-title">Size</h4>
                <div className="filter-options">
                  <button
                    className={`filter-option ${!size ? 'active' : ''}`}
                    onClick={() => updateParam('size', '')}
                  >
                    All
                  </button>
                  {byType.size.map((c) => (
                    <button
                      key={c.id}
                      className={`filter-option ${size === c.slug ? 'active' : ''}`}
                      onClick={() => updateParam('size', c.slug)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {byType.collection.length > 0 && (
              <div className="filter-group">
                <h4 className="filter-title">Collection</h4>
                <div className="filter-options">
                  <button
                    className={`filter-option ${!collection ? 'active' : ''}`}
                    onClick={() => updateParam('collection', '')}
                  >
                    All
                  </button>
                  {byType.collection.map((c) => (
                    <button
                      key={c.id}
                      className={`filter-option ${collection === c.slug ? 'active' : ''}`}
                      onClick={() => updateParam('collection', c.slug)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Products */}
          <div className="shop-content">
            {products.length ? (
              <>
                <div className="product-grid">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} onCartUpdate={handleCartUpdate} />
                  ))}
                </div>

                {/* Pagination */}
                <div className="pagination">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={page <= 1}
                    onClick={() => {
                      const next = new URLSearchParams(params);
                      next.set('page', String(page - 1));
                      setParams(next);
                      window.scrollTo(0, 0);
                    }}
                  >
                    ← Previous
                  </button>
                  <span className="pagination-info">
                    Page <strong>{page}</strong> of <strong>{Math.ceil(total / 12)}</strong>
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={products.length < 12}
                    onClick={() => {
                      const next = new URLSearchParams(params);
                      next.set('page', String(page + 1));
                      setParams(next);
                      window.scrollTo(0, 0);
                    }}
                  >
                    Next →
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <h2>No candles found</h2>
                <p>Try adjusting your filters or search terms</p>
                <button className="btn btn-primary" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
