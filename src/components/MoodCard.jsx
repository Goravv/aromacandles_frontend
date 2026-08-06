import { Link } from 'react-router-dom';

export default function MoodCard({
  mood,
  emoji,
  description,
  scents,
  color = 'sage',
}) {
  const colorClass = {
    sage: 'bg-sage/10 border-sage/20 text-sage-dark',
    gold: 'bg-gold/10 border-gold/20 text-gold',
    warm: 'bg-orange-100 border-orange-200 text-orange-700',
    cool: 'bg-blue-100 border-blue-200 text-blue-700',
  }[color] || 'bg-sage/10 border-sage/20 text-sage-dark';

  return (
    <article className={`mood-card border ${colorClass}`}>
      <div className="mood-card__header">
        <span className="mood-card__emoji">{emoji}</span>
        <h3>{mood}</h3>
      </div>
      <p className="mood-card__description">{description}</p>
      {scents && scents.length > 0 && (
        <ul className="mood-card__scents">
          {scents.map((scent) => (
            <li key={scent}>
              <Link to={`/shop?scent=${scent}`} className="mood-card__link">
                {scent}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
