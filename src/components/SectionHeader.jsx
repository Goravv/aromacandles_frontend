export default function SectionHeader({
  title,
  subtitle,
  description,
  cta,
  ctaUrl,
  align = 'left',
}) {
  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }[align];

  return (
    <div className={`section-header ${alignClass}`}>
      {subtitle && <p className="eyebrow">{subtitle}</p>}
      <h2 className="section-header__title">{title}</h2>
      {description && <p className="section-header__description">{description}</p>}
      {cta && ctaUrl && (
        <a href={ctaUrl} className="link-arrow">
          {cta}
        </a>
      )}
    </div>
  );
}
