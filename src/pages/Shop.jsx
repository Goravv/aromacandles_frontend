import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import ProductCard from '../components/ProductCard.jsx';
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
  const [q, setQ] = useState(params.get('q') || '');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const page = Number(params.get('page')) || 1;
  const sort = params.get('sort') || 'newest';
  const type = params.get('type') || '';

  const scent = params.get('scent') || '';
  const occasion = params.get('occasion') || '';
  const size = params.get('size') || '';
  const collection = params.get('collection') || '';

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

  if (loading && !products.length) {
    return (
      <Layout>
        <SEO title="Shop" />
        <div className="container section">
          <div className="skeleton-grid">
            {Array.from({ length: 4 }).map((_, i) => (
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
      <div className="container section">
        <div className="shop-head">
          <div>
            <h1>Shop</h1>
            <p className="muted">{total} products · INR (₹)</p>
          </div>
          <form
            className="search-inline"
            onSubmit={(e) => {
              e.preventDefault();
              updateParam('q', q);
            }}
          >
            <input
              placeholder="Search candles…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search"
            />
            <button type="submit" className="btn btn-primary">
              Go
            </button>
          </form>
        </div>

        <div className="shop-layout">
          <aside className="filters">
            <label>
              Sort
              <select
                value={sort}
                onChange={(e) => {
                  updateParam('sort', e.target.value);
                }}
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="name">Name A–Z</option>
              </select>
            </label>
            <label>
              Product type
              <select
                value={type}
                onChange={(e) => {
                  updateParam('type', e.target.value);
                }}
              >
                {TYPES.map(([v, l]) => (
                  <option key={v || 'all'} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Scent
              <select
                value={scent}
                onChange={(e) => updateParam('scent', e.target.value)}
              >
                <option value="">Any</option>
                {byType.scent.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Occasion
              <select
                value={occasion}
                onChange={(e) => updateParam('occasion', e.target.value)}
              >
                <option value="">Any</option>
                {byType.occasion.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Size
              <select value={size} onChange={(e) => updateParam('size', e.target.value)}>
                <option value="">Any</option>
                {byType.size.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Collection
              <select
                value={collection}
                onChange={(e) => updateParam('collection', e.target.value)}
              >
                <option value="">Any</option>
                {byType.collection.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </aside>
          <div>
            {products.length ? (
              <div className="product-grid">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <p className="empty-state">No products match these filters.</p>
            )}
            <div className="pagination">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={page <= 1}
                onClick={() => {
                  const next = new URLSearchParams(params);
                  next.set('page', String(page - 1));
                  setParams(next);
                }}
              >
                Previous
              </button>
              <span className="muted">Page {page}</span>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={products.length < 12}
                onClick={() => {
                  const next = new URLSearchParams(params);
                  next.set('page', String(page + 1));
                  setParams(next);
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
