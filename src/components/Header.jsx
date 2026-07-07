import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { user, logout, isAdmin } = useAuth();
  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setSuggestions([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      try {
        const data = await api(`/search/suggest?q=${encodeURIComponent(term)}`);
        setSuggestions(data.suggestions || []);
      } catch {
        setSuggestions([]);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [q]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          <span className="logo-mark">🕯️</span>
          <span>
            Aromacandle
            <small>Light up your world</small>
          </span>
        </Link>
        <nav className="nav-main" aria-label="Primary">
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/blog">Journal</NavLink>
          <NavLink to="/custom">Custom</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <div className="header-actions">
          <div className="header-search">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search candles..."
              aria-label="Search products"
            />
            {suggestions.length > 0 && (
              <div className="search-suggest">
                {suggestions.map((s) => (
                  <Link key={s.id} to={`/product/${s.slug}`} onClick={() => setQ('')}>
                    {s.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
          {user ? (
            <>
              <Link to="/wishlist" className="btn btn-ghost">
                Saved
              </Link>
              <Link to="/cart" className="btn btn-ghost">
                Cart
              </Link>
              {isAdmin && (
                <Link to="/admin" className="btn btn-ghost">
                  Admin
                </Link>
              )}
              <Link to="/account" className="btn btn-ghost">
                Account
              </Link>
              <button type="button" className="btn btn-outline" onClick={() => logout()}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
