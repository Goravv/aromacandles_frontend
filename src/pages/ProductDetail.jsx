import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductAttributes from '../components/ProductAttributes.jsx';
import { api, assetUrl } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api(`/products/${slug}`);
        if (!cancelled) {
          setData(res);
          setActiveImg(0);
        }
        const rel = await api(`/products/${slug}/related`);
        if (!cancelled) setRelated(rel.products || []);
      } catch {
        if (!cancelled) setData(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const p = data?.product;
  const images = p?.images?.length ? p.images : ['/images/placeholder-candle.svg'];
  const [isWishlisted, setIsWishlisted] = useState(p?.isWishlisted || false);
  const [adding, setAdding] = useState(false);

  async function addToCart() {
    if (!user) {
      toast('Sign in to add items to your cart', 'info');
      return;
    }
    setAdding(true);
    try {
      await api('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: p.id, quantity: qty }),
      });
      toast('Added to cart', 'success');
      setQty(1);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setAdding(false);
    }
  }

  async function toggleWishlist() {
    if (!user) {
      toast('Sign in to save items', 'info');
      return;
    }
    try {
      if (isWishlisted) {
        await api(`/wishlist/${p.id}`, { method: 'DELETE' });
        toast('Removed from saved items', 'success');
      } else {
        await api('/wishlist', {
          method: 'POST',
          body: JSON.stringify({ productId: p.id }),
        });
        toast('Added to saved items', 'success');
      }
      setIsWishlisted(!isWishlisted);
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    if (!user) {
      toast('Sign in to review', 'info');
      return;
    }
    try {
      await api('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          productId: p.id,
          rating: Number(review.rating),
          comment: review.comment,
        }),
      });
      toast('Thank you for your review', 'success');
      const res = await api(`/products/${slug}`);
      setData(res);
      setReview({ rating: 5, comment: '' });
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="container section">
          <div className="skeleton-grid">
            <div className="skeleton-card" style={{ minHeight: 420 }} />
          </div>
        </div>
      </Layout>
    );
  }

  if (!p) {
    return (
      <Layout>
        <div className="container section">
          <p className="empty-state">Product not found.</p>
          <Link to="/shop">Back to shop</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title={p.name} description={p.description?.slice(0, 155)} />

      {/* Breadcrumb */}
      <div className="container section-start">
        <nav className="breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/shop">Shop</Link>
          <span>/</span>
          <span className="breadcrumb-current">{p.name}</span>
        </nav>
      </div>

      {/* Product Detail */}
      <div className="container section product-detail">
        {/* Gallery */}
        <div className="product-gallery">
          <div className="zoom-wrap">
            <img
              className="zoom-img"
              src={assetUrl(images[activeImg])}
              alt={p.name}
              loading="eager"
            />
          </div>
          <div className="thumbs">
            {images.map((src, i) => (
              <button
                key={i}
                type="button"
                className={i === activeImg ? 'thumb active' : 'thumb'}
                onClick={() => setActiveImg(i)}
              >
                <img src={assetUrl(src)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div>
          <p className="eyebrow">{p.type?.replace(/_/g, ' ')}</p>
          <h1>{p.name}</h1>

          {/* Price & Stock */}
          <div className="product-price-section">
            <p className="price">₹{Number(p.price).toLocaleString('en-IN')}</p>
            {p.stock > 0 && <span className="stock-badge">In stock</span>}
            {p.stock <= 5 && p.stock > 0 && (
              <span className="stock-badge stock-low">Only {p.stock} left</span>
            )}
            {p.stock === 0 && <span className="stock-badge stock-out">Out of stock</span>}
          </div>

          {/* Description */}
          <p className="product-description">{p.description}</p>

          {/* Trust Badges */}
          <div className="product-trust-badges">
            <div className="trust-badge">✋ Hand-Poured</div>
            <div className="trust-badge">🌿 Natural Wax</div>
            <div className="trust-badge">♻️ Eco-Conscious</div>
          </div>

          {/* Purchase Section */}
          <div className="product-purchase">
            <div className="quantity-selector">
              <label htmlFor="qty">Quantity</label>
              <div className="quantity-control">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  disabled={qty <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <input
                  id="qty"
                  type="number"
                  min={1}
                  max={Math.max(1, p.stock)}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                  disabled={p.stock === 0}
                />
                <button
                  type="button"
                  onClick={() => setQty(Math.min(p.stock, qty + 1))}
                  disabled={qty >= p.stock || p.stock === 0}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={addToCart}
              disabled={adding || p.stock === 0}
              aria-label="Add to cart"
            >
              {adding ? 'Adding...' : 'Add to cart'}
            </button>

            <button
              type="button"
              className={`btn btn-outline wishlist-btn ${isWishlisted ? 'active' : ''}`}
              onClick={toggleWishlist}
              aria-label={isWishlisted ? 'Remove from saved' : 'Save item'}
              title={isWishlisted ? 'Remove from saved' : 'Save item'}
            >
              {isWishlisted ? '❤️' : '🤍'} Save
            </button>
          </div>
        </div>
      </div>

      {/* Product Info Tabs */}
      <div className="container section">
        <div className="tabs">
          <div className="tabs-header">
            <button
              className={`tab-trigger ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`tab-trigger ${activeTab === 'details' ? 'active' : ''}`}
              onClick={() => setActiveTab('details')}
            >
              Details
            </button>
            <button
              className={`tab-trigger ${activeTab === 'care' ? 'active' : ''}`}
              onClick={() => setActiveTab('care')}
            >
              Care & Shipping
            </button>
          </div>

          <div className="tabs-content">
            <div className={`tab-panel ${activeTab === 'overview' ? 'active' : ''}`}>
              <h3>About This Candle</h3>
              <p>{p.description}</p>
              <p>
                Each Aromacandle is hand-poured with care using premium wax and curated
                fragrances. We believe in creating products that are as good for your space as
                they are for the environment.
              </p>
            </div>

            <div className={`tab-panel ${activeTab === 'details' ? 'active' : ''}`}>
              <ProductAttributes
                burnTime={40}
                waxType="Soy & Paraffin Blend"
                vesselMaterial="Hand-blown Glass"
                weight={200}
                scentIntensity={2}
                scents={['Lavender', 'Chamomile', 'Sandalwood']}
              />
            </div>

            <div className={`tab-panel ${activeTab === 'care' ? 'active' : ''}`}>
              <h3>Care Instructions</h3>
              <ul>
                <li>Trim wick to 1/4 inch before each burn for best results</li>
                <li>Allow wax to melt completely during first burn to prevent tunneling</li>
                <li>Burn for 2-4 hours at a time for optimal scent throw</li>
                <li>Keep away from drafts and flammable materials</li>
                <li>Never leave burning candle unattended</li>
              </ul>

              <h3>Shipping & Returns</h3>
              <p>
                We ship within 2-3 business days. Most orders arrive within 5-7 business days.
                If you're not completely satisfied, we offer a 30-day returns policy on all
                candles.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="container section reviews">
        <h2>Customer Reviews {data.ratingAvg != null ? `· ${data.ratingAvg}★` : ''}</h2>
        {data.reviews?.length ? (
          <ul>
            {data.reviews.map((r) => (
              <li key={r.id}>
                <strong>{r.user?.name || 'Customer'}</strong> · {r.rating}★
                <p>{r.comment}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No reviews yet.</p>
        )}
        {user && (
          <form onSubmit={submitReview} className="review-form">
            <label>
              Rating
              <select
                value={review.rating}
                onChange={(e) => setReview((s) => ({ ...s, rating: e.target.value }))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Comment
              <textarea
                value={review.comment}
                onChange={(e) => setReview((s) => ({ ...s, comment: e.target.value }))}
                rows={3}
              />
            </label>
            <button type="submit" className="btn btn-outline">
              Submit review (verified buyers only)
            </button>
          </form>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="section container">
          <h2>Related Products</h2>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}
