import { useState } from 'react';
import { Link, useSearchParams, useNavigate} from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api } from '../api.js';
import { useToast } from '../context/ToastContext.jsx';


export default function Verify() {
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const { toast } = useToast();
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email, otp }),
      });
      toast('Email verified — you can sign in', 'success');

      navigate('/login', { replace: true });

    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    try {
      await api('/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      toast('If the email exists, a new code was sent', 'info');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <Layout>
      <SEO title="Verify email" />
      <div className="container section narrow">
        <h1>Verify email</h1>
        <p className="muted">We sent a 6-digit code to {email || 'your inbox'}.</p>
        <form onSubmit={onSubmit} className="stack">
          <label>
            Code
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              inputMode="numeric"
              required
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            Verify
          </button>
        </form>
        <button type="button" className="btn btn-ghost" onClick={resend}>
          Resend code
        </button>
        <p className="muted">
          Done? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </Layout>
  );
}
