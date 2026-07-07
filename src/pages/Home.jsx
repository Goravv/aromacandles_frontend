import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { api } from '../api.js';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api('/products/featured');
        if (!cancelled) setFeatured(data.products || []);
      } catch {
        if (!cancelled) setFeatured([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Layout>
      <SEO
        title="Handmade luxury candles"
        description="Aromacandle — handmade candles from Jind, Haryana. Scented jars, soy, melts & gifts."
      />
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Jind · Haryana · India</p>
            <h1>Natural light. Curated scent. Quiet luxury.</h1>
            <p className="lede">
              Small-batch candles with a clean burn, elegant jars, and fragrances inspired by
              gardens, rituals, and celebration — from ₹50 to ₹1,100.
            </p>
            <div className="hero-cta">
              <Link to="/shop" className="btn btn-primary">
                Shop collection
              </Link>
              <Link to="/custom" className="btn btn-outline">
                Request a custom piece
              </Link>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-blob" />
            <img
              className="hero-img"
              src="/images/placeholder-candle.svg"
              alt=""
              loading="eager"
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Featured picks</h2>
            <Link to="/shop" className="link-arrow">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="skeleton-grid">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          ) : featured.length ? (
            <div className="product-grid">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="empty-state">Products will appear here once the API is running.</p>
          )}
        </div>
      </section>

      <section className="section section--cream">
        <div className="container split">
          <div>
            <h2>Categories</h2>
            <p className="muted">
              Filter by scent, occasion, size, or collection — lavender to sandalwood, weddings to
              self-care.
            </p>
          </div>
          <ul className="pill-list">
            <li>Scented jar candles</li>
            <li>Pillar & soy</li>
            <li>Wax melts & tea lights</li>
            <li>Premium gift sets</li>
          </ul>
        </div>
      </section>
    </Layout>
  );
}
