export default function FeatureBox({
  icon,
  title,
  description,
}) {
  return (
    <div className="feature-box">
      <div className="feature-box__icon">{icon}</div>
      <h3>{title}</h3>
      <p className="muted">{description}</p>
    </div>
  );
}
