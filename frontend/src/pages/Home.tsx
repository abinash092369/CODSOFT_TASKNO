import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import ProductCard from '@/features/products/components/ProductCard';
import ProductGridSkeleton from '@/components/skeletons/ProductGridSkeleton';
import { Product } from '@/types';

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getFeatured()
      .then((data) => setFeatured(data.products))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section
        style={{
          borderBottom: '1px solid var(--line)',
          backgroundImage:
            'repeating-radial-gradient(circle at 20% 30%, transparent 0, transparent 40px, var(--line) 41px, transparent 42px)',
        }}
      >
        <div className="container" style={{ padding: '100px 24px 90px' }}>
          <span className="eyebrow">Elevation 0 &mdash; Trailhead</span>
          <h1 style={{ fontSize: 'clamp(48px, 8vw, 96px)', lineHeight: 0.95, margin: '12px 0 24px' }}>
            Gear that
            <br />
            earns its pack weight.
          </h1>
          <p style={{ maxWidth: 480, color: 'var(--moss)', fontSize: 18, marginBottom: 32 }}>
            Tents, packs, cookware, and layers tested from trailhead to summit.
            Free shipping on orders over $75.
          </p>
          <Link to="/products" className="btn btn-primary">
            Shop the collection
          </Link>
        </div>
      </section>

      <section className="container" style={{ padding: '64px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 24 }}>
          <h2 style={{ fontSize: 32 }}>Featured Gear</h2>
          <Link to="/products" className="eyebrow">
            View all &rarr;
          </Link>
        </div>
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: 20
            }}
          >
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
