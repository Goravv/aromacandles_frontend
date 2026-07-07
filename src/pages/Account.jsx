import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Account() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({
    name: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
  });

  async function load() {
    try {
      const data = await api('/addresses');
      setAddresses(data.addresses || []);
    } catch {
      setAddresses([]);
    }
  }

  useEffect(() => {
    if (!loading && user) load();
  }, [loading, user]);

  async function addAddress(e) {
    e.preventDefault();
    try {
      await api('/addresses', {
        method: 'POST',
        body: JSON.stringify({ ...form, is_default: addresses.length === 0 }),
      });
      toast('Address saved', 'success');
      setForm({
        name: '',
        street: '',
        city: '',
        state: '',
        pincode: '',
        phone: '',
      });
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  if (!user) {
    return (
      <Layout>
        <SEO title="Account" />
        <div className="container section">
          <p>
            <Link to="/login">Sign in</Link> to manage your account.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Account" />
      <div className="container section">
        <h1>Hello, {user.name}</h1>
        <p className="muted">{user.email}</p>
        <div className="account-grid">
          <div>
            <h2>Saved addresses</h2>
            {addresses.length ? (
              <ul>
                {addresses.map((a) => (
                  <li key={a.id} className="card">
                    <strong>{a.name}</strong>
                    <p>
                      {a.street}, {a.city}, {a.state} {a.pincode}
                      <br />
                      {a.phone}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No addresses yet.</p>
            )}
            <h3>Add address</h3>
            <form onSubmit={addAddress} className="stack">
              <input
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                required
              />
              <input
                placeholder="Street"
                value={form.street}
                onChange={(e) => setForm((s) => ({ ...s, street: e.target.value }))}
                required
              />
              <div className="inline-row">
                <input
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm((s) => ({ ...s, city: e.target.value }))}
                  required
                />
                <input
                  placeholder="State"
                  value={form.state}
                  onChange={(e) => setForm((s) => ({ ...s, state: e.target.value }))}
                  required
                />
              </div>
              <div className="inline-row">
                <input
                  placeholder="Pincode"
                  value={form.pincode}
                  onChange={(e) => setForm((s) => ({ ...s, pincode: e.target.value }))}
                  required
                />
                <input
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Save address
              </button>
            </form>
          </div>
          <div className="card">
            <h2>Quick links</h2>
            <ul className="link-list">
              <li>
                <Link to="/orders">Orders</Link>
              </li>
              <li>
                <Link to="/wishlist">Wishlist</Link>
              </li>
              <li>
                <Link to="/checkout">Checkout</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
}
