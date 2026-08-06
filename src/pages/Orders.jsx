import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api, assetUrl } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Orders() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && user) {
      (async () => {
        try {
          const data = await api('/orders');
          setOrders(data.orders || []);
        } catch {
          setOrders([]);
        } finally {
          setIsLoading(false);
        }
      })();
    }
  }, [loading, user]);

  if (!user) {
    return (
      <Layout>
        <SEO title="Orders" />
        <div className="container section">
          <div className="empty-state">
            <h2>Your orders</h2>
            <p>Sign in to view your order history and track deliveries.</p>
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
      <SEO title="Your orders" />
      <div className="container section">
        <div className="section-head">
          <div>
            <h1>Your orders</h1>
            <p className="muted">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {isLoading ? (
          <div className="order-skeleton">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card" style={{ minHeight: '160px', background: 'linear-gradient(90deg, #ece7df, #f3efe8, #ece7df)', backgroundSize: '200% 100%', animation: 'shimmer 1.2s infinite linear' }} />
            ))}
          </div>
        ) : orders.length ? (
          <ul className="order-list">
            {orders.map((o) => (
              <li key={o.id} className="card order-card">
                <div className="order-header">
                  <div>
                    <strong className="order-id">Order #{o.id}</strong>
                    <p className="muted order-date">{new Date(o.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                  <div className="order-status-badges">
                    <span className={`order-status order-status-${o.status?.toLowerCase().replace(/\s+/g, '-')}`}>
                      {o.status}
                    </span>
                    <span className={`payment-status payment-${o.payment_status?.toLowerCase()}`}>
                      {o.payment_status}
                    </span>
                  </div>
                </div>
                <div className="order-info">
                  <p>
                    <strong>₹{Number(o.total).toLocaleString('en-IN')}</strong>
                    <span className="muted"> · {o.items?.length} item{o.items?.length !== 1 ? 's' : ''}</span>
                  </p>
                </div>
                {o.items?.length > 0 && (
                  <div className="order-items">
                    <div className="thumb-row">
                      {o.items?.slice(0, 4).map((it) => (
                        <img
                          key={it.product?.id}
                          src={assetUrl(it.product?.images?.[0])}
                          alt={it.product?.name}
                          width={48}
                          height={48}
                          loading="lazy"
                        />
                      ))}
                      {o.items?.length > 4 && (
                        <div className="thumb-more">+{o.items.length - 4}</div>
                      )}
                    </div>
                  </div>
                )}
                <Link to={`/orders/${o.id}`} className="link-arrow">
                  View details
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <h2>No orders yet</h2>
            <p>Start shopping to place your first order!</p>
            <Link to="/shop" className="btn btn-primary">
              Browse our collection
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
