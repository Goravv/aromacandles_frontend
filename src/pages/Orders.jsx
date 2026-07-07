import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api, assetUrl } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Orders() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!loading && user) {
      (async () => {
        try {
          const data = await api('/orders');
          setOrders(data.orders || []);
        } catch {
          setOrders([]);
        }
      })();
    }
  }, [loading, user]);

  if (!user) {
    return (
      <Layout>
        <SEO title="Orders" />
        <div className="container section">
          <p>
            <Link to="/login">Sign in</Link> to view orders.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Orders" />
      <div className="container section">
        <h1>Orders</h1>
        {orders.length ? (
          <ul className="order-list">
            {orders.map((o) => (
              <li key={o.id} className="card">
                <div className="row-between">
                  <strong>#{o.id}</strong>
                  <span className="pill">{o.status}</span>
                </div>
                <p className="muted">{new Date(o.created_at).toLocaleString()}</p>
                <p>
                  Total ₹{Number(o.total).toLocaleString('en-IN')} · {o.payment_status}
                </p>
                <div className="thumb-row">
                  {o.items?.slice(0, 4).map((it) => (
                    <img
                      key={it.product?.id}
                      src={assetUrl(it.product?.images?.[0])}
                      alt=""
                      width={48}
                      height={48}
                    />
                  ))}
                </div>
                <Link to={`/orders/${o.id}`} className="link-arrow">
                  Details
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">No orders yet.</p>
        )}
      </div>
    </Layout>
  );
}
