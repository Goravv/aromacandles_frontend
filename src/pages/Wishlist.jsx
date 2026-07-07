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

  useEffect(() => {
    if (!loading && user) {
      (async () => {
        try {
          const data = await api('/wishlist');
          setItems(data.items || []);
        } catch {
          setItems([]);
        }
      })();
    }
  }, [loading, user]);

  if (!user) {
    return (
      <Layout>
        <SEO title="Wishlist" />
        <div className="container section">
          <p>
            <Link to="/login">Sign in</Link> to view saved items.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Saved" />
      <div className="container section">
        <h1>Saved for later</h1>
        {items.length ? (
          <div className="product-grid">
            {items.map((w) => (
              <ProductCard key={w.id} product={w.product} />
            ))}
          </div>
        ) : (
          <p className="empty-state">Nothing saved yet.</p>
        )}
      </div>
    </Layout>
  );
}
