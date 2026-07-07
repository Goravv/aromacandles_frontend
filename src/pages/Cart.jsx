import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api, assetUrl } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Cart() {
  const { user, loading } = useAuth();
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(true);

  async function load() {
    try {
      const data = await api('/cart');
      setItems(data.items || []);
    } catch {
      setItems([]);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!loading && user) load();
    if (!loading && !user) setBusy(false);
  }, [loading, user]);

  async function updateQty(id, quantity) {
    await api(`/cart/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    });
    load();
  }

  async function remove(id) {
    await api(`/cart/${id}`, { method: 'DELETE' });
    load();
  }

  const subtotal = items.reduce(
    (s, i) => s + Number(i.product.price) * i.quantity,
    0
  );

  if (!user) {
    return (
      <Layout>
        <SEO title="Cart" />
        <div className="container section">
          <div className="empty-state">
            <h1>Your cart</h1>
            <p>Sign in to view and manage your cart.</p>
            <Link to="/login" className="btn btn-primary">
              Sign in
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Cart" />
      <div className="container section">
        <h1>Cart</h1>
        {busy ? (
          <p className="muted">Loading…</p>
        ) : items.length ? (
          <div className="cart-layout">
            <ul className="cart-list">
              {items.map((line) => (
                <li key={line.id} className="cart-line">
                  <img
                    src={assetUrl(line.product.images?.[0])}
                    alt=""
                    width={96}
                    height={96}
                    loading="lazy"
                  />
                  <div>
                    <Link to={`/product/${line.product.slug}`}>{line.product.name}</Link>
                    <p className="muted">
                      ₹{Number(line.product.price).toLocaleString('en-IN')} each
                    </p>
                    <div className="cart-line-actions">
                      <input
                        type="number"
                        min={1}
                        max={line.product.stock}
                        value={line.quantity}
                        onChange={(e) => updateQty(line.id, Number(e.target.value))}
                      />
                      <button type="button" className="btn btn-ghost" onClick={() => remove(line.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="cart-summary">
              <div className="card">
                <div className="row-between">
                  <span>Subtotal</span>
                  <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
                </div>
                <p className="muted small">Shipping & GST calculated at checkout.</p>
                <Link to="/checkout" className="btn btn-primary btn-block">
                  Checkout
                </Link>
              </div>
            </aside>
          </div>
        ) : (
          <div className="empty-state">
            <p>Your cart is empty.</p>
            <Link to="/shop" className="btn btn-primary">
              Browse catalog
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
