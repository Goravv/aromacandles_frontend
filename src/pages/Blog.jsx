import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api } from '../api.js';

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api('/blogs');
        if (!cancelled) setPosts(data.posts || []);
      } catch {
        if (!cancelled) setPosts([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Layout>
      <SEO title="Journal" description="Candle care, scent guides, and gifting ideas from Aromacandle." />
      <div className="container section">
        <h1>Journal</h1>
        <p className="muted">Tips, rituals, and inspiration.</p>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : posts.length ? (
          <div className="blog-grid">
            {posts.map((p) => (
              <article key={p.id} className="card blog-card">
                <Link to={`/blog/${p.slug}`}>
                  <h2>{p.title}</h2>
                </Link>
                <p className="muted small">
                  {p.published_at ? new Date(p.published_at).toLocaleDateString() : ''}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-state">No posts yet.</p>
        )}
      </div>
    </Layout>
  );
}
