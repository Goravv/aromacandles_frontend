import { useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl, api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductCard({ product, onCartUpdate }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isWishlisted, setIsWishlisted] = useState(product.isWishlisted || false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  const img = product.images?.[imageIndex] || '/images/placeholder-candle.svg';
  const secondImg = product.images?.[1] || product.images?.[0];

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    if (!user) {
      toast('Sign in to save items', 'info');
      return;
    }
    try {
      if (isWishlisted) {
        await api(`/wishlist/product/${product.id}`, { method: 'DELETE' });
        toast('Removed from saved items', 'success');
      } else {
        await api('/wishlist', {
          method: 'POST',
          body: JSON.stringify({ productId: product.id }),
        });
        toast('Added to saved items', 'success');
      }
      setIsWishlisted(!isWishlisted);
    } catch (e) {
      toast(e.message || 'Could not update saved items', 'error');
    }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!user) {
      toast('Sign in to add to cart', 'info');
      return;
    }
    setAddingToCart(true);
    try {
      await api('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      toast('Added to cart', 'success');
      if (onCartUpdate) onCartUpdate();
    } catch {
      toast('Could not add to cart', 'error');
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <article className="product-card">
      <div style={{ position: 'relative' }}>
        <Link to={`/product/${product.slug}`} className="product-card__media">
          <img
            src={assetUrl(img)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width={640}
            height={640}
          />
          {secondImg && secondImg !== img && (
            <img
              src={assetUrl(secondImg)}
              alt={product.name}
              loading="lazy"
              decoding="async"
              width={640}
              height={640}
              className="product-card__image-alt"
            />
          )}
        </Link>

        <button
          type="button"
          className={`product-card__wishlist ${isWishlisted ? 'active' : ''}`}
          onClick={handleWishlistToggle}
          aria-label={isWishlisted ? 'Remove from saved' : 'Save item'}
          title={isWishlisted ? 'Remove from saved' : 'Save item'}
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '12px',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            zIndex: 10,
          }}
        >
          {isWishlisted ? '❤️' : '🤍'}
        </button>

        <div className="product-card__overlay">
          <Link to={`/product/${product.slug}`} className="btn btn-outline btn-lg" style={{ flex: 1 }}>
            View Details
          </Link>
        </div>
      </div>

      <div className="product-card__body">
        <Link to={`/product/${product.slug}`} style={{ textDecoration: 'none' }}>
          <h3>{product.name}</h3>
        </Link>

        <div className="product-card__price">
          ₹{Number(product.price).toLocaleString('en-IN')}
        </div>

        <div className="product-card__meta">
          {product.stock <= 5 && product.stock > 0 && (
            <span className="stock-warning">Only {product.stock} left</span>
          )}
          {product.stock === 0 && (
            <span className="stock-out">Out of stock</span>
          )}
          {product.stock > 5 && (
            <span className="stock-available">In stock</span>
          )}
        </div>

        <div className="product-card__badges">
          <span className="badge-handmade">✋ Handmade</span>
        </div>
      </div>
    </article>
  );
}
