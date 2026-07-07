import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(window.Razorpay);
    s.onerror = () => reject(new Error('Razorpay failed to load'));
    document.body.appendChild(s);
  });
}

export default function Checkout() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState('');
  const [coupon, setCoupon] = useState('');
  const [quote, setQuote] = useState(null);
  const [pincode, setPincode] = useState('');
  const [weight, setWeight] = useState(0.5);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      (async () => {
        try {
          const data = await api('/addresses');
          setAddresses(data.addresses || []);
          if (data.addresses?.[0]) setAddressId(String(data.addresses[0].id));
        } catch {
          /* ignore */
        }
      })();
    }
  }, [loading, user]);

  async function previewShipping() {
    try {
      const data = await api('/shipping/quote', {
        method: 'POST',
        body: JSON.stringify({ pincode, weightKg: weight }),
      });
      setQuote(data);
      toast('Shipping estimate updated', 'success');
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function pay() {
    if (!addressId) {
      toast('Choose a delivery address', 'error');
      return;
    }
    setBusy(true);
    try {
      const data = await api('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({
          addressId: Number(addressId),
          couponCode: coupon || undefined,
        }),
      });
      if (!data.keyId || !data.razorpayOrderId) {
        toast('Payment gateway not configured. Set Razorpay keys in .env', 'error');
        setBusy(false);
        return;
      }
      const Razorpay = await loadRazorpay();
      const options = {
        key: data.keyId,
        amount: data.amountPaise,
        currency: data.currency || 'INR',
        name: 'Aromacandle',
        description: `Order #${data.orderId}`,
        order_id: data.razorpayOrderId,
        handler: async function (response) {
          try {
            await api('/orders/verify-payment', {
              method: 'POST',
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            navigate(`/order-success/${data.orderId}`);
          } catch (e) {
            toast(e.message, 'error');
          }
        },
        modal: {
          ondismiss: async () => {
            try {
              await api('/orders/payment-failed', {
                method: 'POST',
                body: JSON.stringify({ orderId: data.orderId }),
              });
            } catch {
              /* ignore */
            }
            toast('Payment cancelled. You can retry.', 'info');
            setBusy(false);
          },
        },
        theme: { color: '#8AAE8A' },
      };
      const rzp = new Razorpay(options);
      rzp.open();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <Layout>
        <SEO title="Checkout" />
        <div className="container section">
          <p className="empty-state">Sign in to checkout.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Checkout" />
      <div className="container section">
        <h1>Checkout</h1>
        <div className="checkout-grid">
          <div>
            <h2>Delivery address</h2>
            {addresses.length ? (
              <ul className="address-list">
                {addresses.map((a) => (
                  <li key={a.id}>
                    <label className="radio-card">
                      <input
                        type="radio"
                        name="addr"
                        checked={String(addressId) === String(a.id)}
                        onChange={() => setAddressId(String(a.id))}
                      />
                      <span>
                        <strong>{a.name}</strong>
                        <br />
                        {a.street}, {a.city}, {a.state} {a.pincode}
                        <br />
                        {a.phone}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No addresses saved.</p>
            )}
            <div className="card">
              <h3>Add address (use Account page in production)</h3>
              <p className="muted small">
                For demo, add a row via API or seed. Minimum: one address with id matching
                selection.
              </p>
            </div>
            <h2>Coupon</h2>
            <div className="inline-row">
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                placeholder="WELCOME10"
              />
            </div>
            <h2>Shipping estimate</h2>
            <div className="inline-row">
              <input
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="6-digit pincode"
                maxLength={6}
              />
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
              />
              <button type="button" className="btn btn-outline" onClick={previewShipping}>
                Estimate
              </button>
            </div>
            {quote && (
              <p className="muted">
                Estimated ₹{quote.cost} (zone {quote.zone?.name || '—'})
                {quote.message ? ` · ${quote.message}` : ''}
              </p>
            )}
          </div>
          <aside className="card">
            <p className="muted">
              You will be redirected to Razorpay (UPI, cards, netbanking, wallets).
            </p>
            <button type="button" className="btn btn-primary btn-block" onClick={pay} disabled={busy}>
              {busy ? 'Please wait…' : 'Pay securely'}
            </button>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
