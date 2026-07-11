import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '@/services/api';
import { useCart } from '@/contexts/CartContext';
import ProductDetailSkeleton from '@/components/skeletons/ProductDetailSkeleton';
import { Product } from '@/types';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setAdded(false);
    setLoading(true);
    api
      .getProduct(slug)
      .then((data) => setProduct(data.product))
      .catch((err: any) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (error) {
    return (
      <div className="container" style={{ padding: '64px 24px' }}>
        <p className="error-text">{error}</p>
        <Link to="/products" className="btn btn-outline" style={{ marginTop: 16 }}>
          Back to shop
        </Link>
      </div>
    );
  }

  if (loading || !product) {
    return <ProductDetailSkeleton />;
  }

  const outOfStock = product.stock <= 0;

  function handleAddToCart() {
    if (product) {
      addItem(product, quantity);
      setAdded(true);
    }
  }

  return (
    <div className="container" style={{ padding: '48px 24px 80px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
        <div className="card" style={{ aspectRatio: '1 / 1', overflow: 'hidden' }}>
          <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        <div>
          <span className="eyebrow">{product.category}</span>
          <h1 style={{ fontSize: 40, margin: '8px 0 16px' }}>{product.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <span className="price" style={{ fontSize: 28 }}>
              ${product.price.toFixed(2)}
            </span>
            <span className="badge">&#9733; {product.rating.toFixed(1)}</span>
            <span className="badge">{outOfStock ? 'Out of stock' : `${product.stock} in stock`}</span>
          </div>

          <p style={{ color: 'var(--moss)', lineHeight: 1.6, marginBottom: 32 }}>{product.description}</p>

          {!outOfStock && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div className="form-field" style={{ marginBottom: 0, width: 100 }}>
                <label>Qty</label>
                <input
                  type="number"
                  min={1}
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.min(product.stock, Math.max(1, Number(e.target.value))))}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-primary" disabled={outOfStock} onClick={handleAddToCart}>
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
            {added && (
              <button className="btn btn-outline" onClick={() => navigate('/cart')}>
                View Cart &rarr;
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
