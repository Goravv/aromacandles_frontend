import { useState } from 'react';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api } from '../api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function CustomOrder() {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: '',
    product_type: 'scented_jar',
    scent: '',
    size: 'medium',
    message: '',
    delivery_date: '',
  });
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/custom-orders', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      toast('Request received — we will contact you shortly', 'success');
      setForm({
        name: '',
        product_type: 'scented_jar',
        scent: '',
        size: 'medium',
        message: '',
        delivery_date: '',
      });
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <SEO title="Custom candles" />
      <div className="container section narrow">
        <h1>Personalized candle request</h1>
        <p className="muted">
          Tell us the name, message, scent preference, size, and preferred delivery date. We will
          confirm availability and pricing.
        </p>
        <form onSubmit={onSubmit} className="stack">
          <label>
            Your name
            <input
              value={form.name}
              onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
              required
            />
          </label>
          <label>
            Product type
            <select
              value={form.product_type}
              onChange={(e) => setForm((s) => ({ ...s, product_type: e.target.value }))}
            >
              <option value="scented_jar">Scented jar</option>
              <option value="pillar">Pillar</option>
              <option value="soy">Soy</option>
              <option value="wax_melt">Wax melts</option>
              <option value="gift_set">Gift set</option>
            </select>
          </label>
          <label>
            Scent preference
            <input
              value={form.scent}
              onChange={(e) => setForm((s) => ({ ...s, scent: e.target.value }))}
            />
          </label>
          <label>
            Size
            <select
              value={form.size}
              onChange={(e) => setForm((s) => ({ ...s, size: e.target.value }))}
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </label>
          <label>
            Message / personalization
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm((s) => ({ ...s, message: e.target.value }))}
            />
          </label>
          <label>
            Preferred delivery date
            <input
              type="date"
              value={form.delivery_date}
              onChange={(e) => setForm((s) => ({ ...s, delivery_date: e.target.value }))}
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Sending…' : 'Submit request'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
