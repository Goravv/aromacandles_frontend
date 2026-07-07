import { useEffect } from 'react';

export default function SEO({ title, description, path = '' }) {
  useEffect(() => {
    const base = 'Aromacandle';
    document.title = title ? `${title} · ${base}` : `${base} — Light up your world`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      'content',
      description ||
        'Handmade candles from Jind, Haryana. Luxury scents, natural ingredients, ₹50–₹1,100.'
    );
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    const origin = window.location.origin;
    link.setAttribute('href', `${origin}${path || window.location.pathname}`);
  }, [title, description, path]);

  return null;
}
