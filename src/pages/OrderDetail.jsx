import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api, assetUrl } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (!loading && user) {
      (async () => {
        try {
          const data = await api(`/orders/${id}`);
          setOrder(data.order);
        } catch {
          setOrder(null);
        }
      })();
    }
  }, [loading, user, id]);

  if (!user) {
    return (
      <Layout>
        <SEO title="Order" />
        <div className="container section">
          <Link to="/login">Sign in</Link>
        </div>
      </Layout>
    );
  }

  if (!order) {
    return (
      <Layout>
        <SEO title="Order" />
        <div className="container section">
          <p>Loading or not found.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title={`Order #${order.id}`} />
      <div className="container section">
        <h1>Order #{order.id}</h1>
        <p className="muted">
          {new Date(order.created_at).toLocaleString()} · {order.status} ·{' '}
          {order.payment_status}
        </p>
        <div className="card">
          <h2>Ship to</h2>
          <p>
            {order.address?.name}
            <br />
            {order.address?.street}, {order.address?.city}, {order.address?.state}{' '}
            {order.address?.pincode}
            <br />
            {order.address?.phone}
          </p>
        </div>
        <h2>Items</h2>
        <ul className="cart-list">
          {order.items?.map((it) => (
            <li key={it.product?.slug} className="cart-line">
              <img
                src={assetUrl(it.product?.images?.[0])}
                alt=""
                width={72}
                height={72}
              />
              <div>
                <strong>{it.product?.name}</strong>
                <p>
                  ₹{Number(it.price).toLocaleString('en-IN')} × {it.quantity}
                </p>
                {it.customization_note && (
                  <p className="muted small">Note: {it.customization_note}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="card">
          <div className="row-between">
            <span>Subtotal</span>
            <span>₹{Number(order.subtotal).toLocaleString('en-IN')}</span>
          </div>
          <div className="row-between">
            <span>Discount</span>
            <span>₹{Number(order.discount).toLocaleString('en-IN')}</span>
          </div>
          <div className="row-between">
            <span>Shipping</span>
            <span>₹{Number(order.shipping_cost).toLocaleString('en-IN')}</span>
          </div>
          <div className="row-between">
            <span>GST</span>
            <span>₹{Number(order.gst).toLocaleString('en-IN')}</span>
          </div>
          <div className="row-between">
            <strong>Total</strong>
            <strong>₹{Number(order.total).toLocaleString('en-IN')}</strong>
          </div>
        </div>
      </div>
    </Layout>
  );
}
