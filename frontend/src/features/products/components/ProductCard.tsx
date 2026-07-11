import { Link } from 'react-router-dom';
import { Product } from '@/types';

export default function ProductCard({ product }: { product: Product }) {
  const outOfStock = product.stock <= 0;

  return (
    <Link to={`/products/${product.slug}`} className="card" style={{ display: 'block', overflow: 'hidden' }}>
      <div style={{ position: 'relative', aspectRatio: '1 / 1', background: 'var(--forest-light)' }}>
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {outOfStock && (
          <span
            className="badge"
            style={{ position: 'absolute', top: 10, left: 10, background: 'var(--ink)' }}
          >
            Out of stock
          </span>
        )}
      </div>
      <div style={{ padding: '14px 16px' }}>
        <span className="eyebrow">{product.category}</span>
        <h3 style={{ fontSize: 20, margin: '4px 0 8px' }}>{product.name}</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="price" style={{ fontSize: 17 }}>
            ${product.price.toFixed(2)}
          </span>
          <span className="badge">&#9733; {product.rating.toFixed(1)}</span>
        </div>
      </div>
    </Link>
  );
}
