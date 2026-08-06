import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [searchFocused, setSearchFocused] = useState(false);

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

  useEffect(() => {
    if (!user) {
      setCartCount(0);
      return;
    }
    async function fetchCart() {
      try {
        const data = await api('/cart');
        const count = data.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
        setCartCount(count);
      } catch {
        setCartCount(0);
      }
    }
    fetchCart();
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (q.trim()) {
      navigate(`/shop?search=${encodeURIComponent(q)}`);
      setQ('');
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (slug) => {
    setQ('');
    setSuggestions([]);
  };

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
          <form className="header-search" onSubmit={handleSearch}>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
              placeholder="Search candles..."
              aria-label="Search products"
            />
            {q && (
              <button type="button" className="search-clear" onClick={() => { setQ(''); setSuggestions([]); }} aria-label="Clear search">
                ✕
              </button>
            )}
            {suggestions.length > 0 && searchFocused && (
              <div className="search-suggest">
                {suggestions.map((s) => (
                  <Link
                    key={s.id}
                    to={`/product/${s.slug}`}
                    onClick={() => handleSuggestionClick(s.slug)}
                  >
                    <span className="search-name">{s.name}</span>
                    <span className="search-price">₹{Number(s.price).toLocaleString('en-IN')}</span>
                  </Link>
                ))}
              </div>
            )}
          </form>

          {user ? (
            <>
              <Link to="/wishlist" className="btn btn-ghost" title="Saved items">
                ❤️ Saved
              </Link>
              <Link to="/cart" className="btn btn-ghost cart-btn" title="Shopping cart">
                🛒 Cart
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>
              {isAdmin && (
                <Link to="/admin" className="btn btn-ghost" title="Admin dashboard">
                  ⚙️ Admin
                </Link>
              )}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate('/account')}
                title="Account settings"
              >
                👤 Account
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => logout()}
              >
                Sign out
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
