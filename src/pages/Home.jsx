import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';
import ProductCard from '../components/ProductCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import CollectionCard from '../components/CollectionCard.jsx';
import TestimonialCard from '../components/TestimonialCard.jsx';
import FeatureBox from '../components/FeatureBox.jsx';
import MoodCard from '../components/MoodCard.jsx';
import { api } from '../api.js';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api('/products/featured');
        if (!cancelled) setFeatured(data.products || []);
      } catch {
        if (!cancelled) setFeatured([]);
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
      <SEO
        title="Handmade luxury candles"
        description="Aromacandle — handmade candles from Jind, Haryana. Scented jars, soy, melts & gifts."
      />

      {/* ============================================================ */}
      {/* HERO SECTION */}
      {/* ============================================================ */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Jind · Haryana · India</p>
            <h1>Natural light. Curated scent. Quiet luxury.</h1>
            <p className="lede">
              Hand-poured candles with a clean burn, elegant jars, and fragrances inspired by
              gardens, rituals, and celebration — from ₹50 to ₹1,100.
            </p>
            <div className="hero-cta">
              <Link to="/shop" className="btn btn-primary">
                Shop collection
              </Link>
              <Link to="/custom" className="btn btn-outline">
                Request a custom piece
              </Link>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-blob" />
            <img
              className="hero-img"
              src="/images/placeholder-candle.svg"
              alt=""
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* WHY AROMACANDLE SECTION */}
      {/* ============================================================ */}
      <section className="section section--cream">
        <div className="container">
          <SectionHeader
            title="Why Aromacandle"
            description="We believe candles should feel as good as they smell. Every step, from sourcing to packaging, reflects our commitment to quality and intention."
            align="center"
          />
          <div className="features-grid">
            <FeatureBox
              icon="✋"
              title="Hand-Poured"
              description="Each candle is carefully poured by hand in our studio in Jind, using traditional techniques that ensure consistent quality."
            />
            <FeatureBox
              icon="🌿"
              title="Natural Wax"
              description="We use premium soy and paraffin blends sourced responsibly, ensuring a clean, even burn every time."
            />
            <FeatureBox
              icon="🌸"
              title="Thoughtfully Scented"
              description="Our fragrances are curated to evoke emotions and moments—from calming evenings to joyful celebrations."
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* FEATURED COLLECTIONS */}
      {/* ============================================================ */}
      <section className="section">
        <div className="container">
          <SectionHeader
            title="Featured Collections"
            subtitle="Discover Our Stories"
            description="Explore curated collections designed for every mood and occasion"
          />
          <div className="collections-grid">
            <CollectionCard
              name="Everyday Essentials"
              description="Timeless scents for everyday moments"
              slug="everyday-essentials"
              count={8}
            />
            <CollectionCard
              name="Seasonal Specials"
              description="Limited editions celebrating the seasons"
              slug="seasonal"
              count={5}
            />
            <CollectionCard
              name="Gift-Ready Sets"
              description="Beautifully curated gift collections"
              slug="gift-sets"
              count={6}
            />
            <CollectionCard
              name="Wellness & Self-Care"
              description="Scents that nurture and calm"
              slug="wellness"
              count={7}
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* FEATURED PRODUCTS */}
      {/* ============================================================ */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Customer Favorites</h2>
              <p className="muted">Best-loved candles, trusted by thousands</p>
            </div>
            <Link to="/shop" className="link-arrow">
              View all products
            </Link>
          </div>
          {loading ? (
            <div className="skeleton-grid">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          ) : featured.length ? (
            <div className="product-grid">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="empty-state">Products will appear here once the API is running.</p>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* SCENT MOOD GUIDE */}
      {/* ============================================================ */}
      <section className="section section--cream">
        <div className="container">
          <SectionHeader
            title="Find Your Scent"
            subtitle="Mood Guide"
            description="Choose candles that match your mood and create the perfect atmosphere"
            align="center"
          />
          <div className="moods-grid">
            <MoodCard
              emoji="😌"
              mood="Relaxation"
              description="Unwind and let stress melt away"
              scents={['Lavender', 'Chamomile', 'Eucalyptus']}
              color="sage"
            />
            <MoodCard
              emoji="⚡"
              mood="Energizing"
              description="Feel invigorated and ready to conquer"
              scents={['Citrus', 'Mint', 'Ginger']}
              color="warm"
            />
            <MoodCard
              emoji="💕"
              mood="Romance"
              description="Create intimate, sensual moments"
              scents={['Rose', 'Sandalwood', 'Vanilla']}
              color="gold"
            />
            <MoodCard
              emoji="🎉"
              mood="Celebration"
              description="Festive scents for joyful gatherings"
              scents={['Jasmine', 'Amber', 'Patchouli']}
              color="cool"
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* TESTIMONIALS SECTION */}
      {/* ============================================================ */}
      <section className="section">
        <div className="container">
          <SectionHeader
            title="Loved by Our Customers"
            subtitle="Reviews & Testimonials"
            description="See why thousands of customers trust Aromacandle for their home fragrance needs"
            align="center"
          />
          <div className="testimonials-grid">
            <TestimonialCard
              quote="The quality is exceptional. These candles burn evenly and the scent is absolutely perfect. I've already recommended Aromacandle to all my friends!"
              author="Priya Sharma"
              role="Delhi"
              rating={5}
            />
            <TestimonialCard
              quote="I was skeptical about ordering online, but these exceeded my expectations. The packaging is beautiful and makes an amazing gift."
              author="Amit Patel"
              role="Mumbai"
              rating={5}
            />
            <TestimonialCard
              quote="Every single candle from Aromacandle is like a little moment of luxury. The scent profiles are sophisticated and long-lasting."
              author="Sarah Johnson"
              role="Bangalore"
              rating={5}
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CATEGORIES SECTION */}
      {/* ============================================================ */}
      <section className="section section--cream">
        <div className="container split">
          <div>
            <h2>Browse by Type</h2>
            <p className="muted">
              From scented jar candles to wax melts, find the perfect format for your space.
            </p>
          </div>
          <ul className="pill-list">
            <li>Scented jar candles</li>
            <li>Pillar & soy candles</li>
            <li>Wax melts & tea lights</li>
            <li>Premium gift sets</li>
          </ul>
        </div>
      </section>

      {/* ============================================================ */}
      {/* GIFT SECTION */}
      {/* ============================================================ */}
      <section className="section">
        <div className="container">
          <div className="gift-section">
            <div className="gift-section__content">
              <div className="eyebrow">Gift Ideas</div>
              <h2>Give the Gift of Atmosphere</h2>
              <p className="lede">
                Beautifully packaged, thoughtfully scented. Whether it's a birthday, anniversary, or
                corporate gift, our curated sets make every occasion special.
              </p>
              <Link to="/shop?collection=gift-sets" className="btn btn-primary">
                Shop gift sets
              </Link>
            </div>
            <div className="gift-section__visual">
              <div className="gift-visual-placeholder">🎁</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* NEWSLETTER SECTION */}
      {/* ============================================================ */}
      <section className="section section--cream">
        <div className="container">
          <div className="newsletter-card">
            <h2>Join Our Community</h2>
            <p>
              Get early access to new collections, exclusive offers, and 10% off your first order.
            </p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email"
                required
                aria-label="Email address"
              />
              <button type="submit" className="btn btn-primary">
                Subscribe
              </button>
            </form>
            <p className="newsletter-disclaimer">We respect your privacy. Unsubscribe anytime.</p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
