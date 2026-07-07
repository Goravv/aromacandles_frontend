import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import { api, assetUrl } from '../api.js';

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api(`/blogs/${slug}`);
        if (!cancelled) setPost(data.post);
      } catch {
        if (!cancelled) setPost(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (!post) {
    return (
      <Layout>
        <div className="container section">
          <p>Not found.</p>
          <Link to="/blog">Back</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title={post.title} />
      <article className="container section narrow article">
        {post.image && (
          <img
            className="article-hero"
            src={assetUrl(post.image)}
            alt=""
            loading="lazy"
          />
        )}
        <p className="eyebrow">{post.author}</p>
        <h1>{post.title}</h1>
        <div
          className="article-body"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>
    </Layout>
  );
}
