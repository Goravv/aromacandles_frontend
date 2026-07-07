import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import ProductCard from '../components/ProductCard.jsx';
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

  async function addToCart() {
    if (!user) {
      toast('Sign in to add items to your cart', 'info');
      return;
    }
    try {
      await api('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: p.id, quantity: qty }),
      });
      toast('Added to cart', 'success');
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function toggleWishlist() {
    if (!user) {
      toast('Sign in to save items', 'info');
      return;
    }
    try {
      await api(`/wishlist/${p.id}`, { method: 'POST' });
      toast('Saved to wishlist', 'success');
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
          <Link to="/shop">
            Back to shop
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title={p.name} description={p.description?.slice(0, 155)} />
      <div className="container section product-detail">
        <div className="product-gallery">
          <div className="zoom-wrap">
            <img
              className="zoom-img"
              src={assetUrl(images[activeImg])}
              alt=""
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
        <div>
          <p className="eyebrow">{p.type?.replace(/_/g, ' ')}</p>
          <h1>{p.name}</h1>
          <p className="price">₹{Number(p.price).toLocaleString('en-IN')}</p>
          <p className="muted">{p.description}</p>
          <div className="buy-row">
            <label>
              Qty
              <input
                type="number"
                min={1}
                max={Math.max(1, p.stock)}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
              />
            </label>
            <button type="button" className="btn btn-primary" onClick={addToCart}>
              Add to cart
            </button>
            <button type="button" className="btn btn-outline" onClick={toggleWishlist}>
              Save
            </button>
          </div>
          <p className="muted small">Stock: {p.stock}</p>

          <section className="reviews">
            <h2>Reviews {data.ratingAvg != null ? `· ${data.ratingAvg}★` : ''}</h2>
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
                    onChange={(e) =>
                      setReview((s) => ({ ...s, rating: e.target.value }))
                    }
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
                    onChange={(e) =>
                      setReview((s) => ({ ...s, comment: e.target.value }))
                    }
                    rows={3}
                  />
                </label>
                <button type="submit" className="btn btn-outline">
                  Submit review (verified buyers only)
                </button>
              </form>
            )}
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section">
          <div className="container">
            <h2>Related</h2>
            <div className="product-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
