import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="logo logo--footer">Aromacandle</div>
          <p className="muted">
            Handmade in Jind, Haryana. Natural wax, curated scents, thoughtful gifting.
          </p>
        </div>
        <div>
          <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Explore</h4>
          <ul className="link-list" style={{ gap: '0.75rem' }}>
            <li>
              <Link to="/shop">All products</Link>
            </li>
            <li>
              <Link to="/blog">Journal</Link>
            </li>
            <li>
              <Link to="/custom">Personalized candles</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Visit</h4>
          <p className="muted">
            Jind, Haryana, India
            <br />
            <a href="mailto:hello@aromacandle.in" style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}>hello@aromacandle.in</a>
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Aromacandle. All rights reserved.</span>
        <span className="muted">Prices in INR (₹) · GST as applicable</span>
      </div>
    </footer>
  );
}
