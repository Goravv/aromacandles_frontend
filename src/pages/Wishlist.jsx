import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Wishlist() {
  const { user, loading } = useAuth();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && user) {
      (async () => {
        try {
          const data = await api('/wishlist');
          setItems(data.items || []);
        } catch {
          setItems([]);
        } finally {
          setIsLoading(false);
        }
      })();
    }
  }, [loading, user]);

  if (!user) {
    return (
      <Layout>
        <SEO title="Saved items" />
        <div className="container section">
          <div className="empty-state">
            <h2>Save items for later</h2>
            <p>Sign in to see your saved candles and get personalized recommendations.</p>
            <Link to="/login" className="btn btn-primary">
              Sign in to your account
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Saved items" />
      <div className="container section">
        <div className="section-head">
          <div>
            <h1>Saved for later</h1>
            <p className="muted">{items.length} item{items.length !== 1 ? 's' : ''} saved</p>
          </div>
        </div>

        {isLoading ? (
          <div className="skeleton-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        ) : items.length ? (
          <div className="product-grid">
            {items.map((w) => (
              <ProductCard key={w.id} product={w.product} onCartUpdate={() => {}} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>Nothing saved yet</h2>
            <p>Explore our collection and save your favorite candles.</p>
            <Link to="/shop" className="btn btn-primary">
              Browse all candles
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
