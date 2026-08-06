export default function TestimonialCard({
  quote,
  author,
  role,
  rating = 5,
  image,
}) {
  return (
    <article className="testimonial-card">
      <div className="testimonial-card__header">
        <div className="testimonial-card__rating">
          {'⭐'.repeat(rating)}
        </div>
        <div className="testimonial-card__author-info">
          {image && (
            <img
              src={image}
              alt={author}
              className="testimonial-card__avatar"
            />
          )}
          <div>
            <p className="testimonial-card__name">{author}</p>
            {role && <p className="testimonial-card__role">{role}</p>}
          </div>
        </div>
      </div>
      <p className="testimonial-card__quote">{quote}</p>
    </article>
  );
}
