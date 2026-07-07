import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';

export default function About() {
  return (
    <Layout>
      <SEO title="About" />
      <div className="container section narrow">
        <h1>About Aromacandle</h1>
        <p className="lede">
          We are a small handmade studio in Jind, Haryana, crafting candles with natural wax blends,
          cotton wicks, and fragrances chosen for calm evenings, celebrations, and thoughtful gifts.
        </p>
        <p>
          Every jar is poured in small batches. Prices range from ₹50 to ₹1,100 so you can enjoy
          everyday glow or a luxury statement piece.
        </p>
      </div>
    </Layout>
  );
}
