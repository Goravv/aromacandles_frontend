import { Link } from 'react-router-dom';
import { assetUrl } from '../api.js';

export default function ProductCard({ product }) {
  const img = product.images?.[0] || '/images/placeholder-candle.svg';
  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-card__media">
        <img
          src={assetUrl(img)}
          alt=""
          loading="lazy"
          decoding="async"
          width={640}
          height={640}
        />
      </Link>
      <div className="product-card__body">
        <Link to={`/product/${product.slug}`}>
          <h3>{product.name}</h3>
        </Link>
        <p className="price">₹{Number(product.price).toLocaleString('en-IN')}</p>
      </div>
    </article>
  );
}
