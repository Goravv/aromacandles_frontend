import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SEO from '../components/SEO.jsx';

export default function OrderSuccess() {
  const { id } = useParams();
  return (
    <Layout>
      <SEO title="Order confirmed" />
      <div className="container section narrow">
        <h1>Thank you</h1>
        <p className="lede">
          Order #{id} is confirmed. A confirmation email has been sent if SMTP is configured.
        </p>
        <Link to="/orders" className="btn btn-primary">
          View orders
        </Link>
      </div>
    </Layout>
  );
}
