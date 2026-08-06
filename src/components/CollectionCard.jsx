import { Link } from 'react-router-dom';

export default function CollectionCard({
  name,
  description,
  image,
  slug,
  count,
}) {
  return (
    <article className="collection-card">
      <div className="collection-card__image">
        {image ? (
          <img src={image} alt={name} loading="lazy" />
        ) : (
          <div className="collection-card__placeholder">🕯️</div>
        )}
      </div>
      <div className="collection-card__content">
        <h3>{name}</h3>
        {description && <p className="muted">{description}</p>}
        {count && <p className="small">{count} candles</p>}
        <Link to={`/shop?collection=${slug}`} className="link-arrow">
          Explore
        </Link>
      </div>
    </article>
  );
}
