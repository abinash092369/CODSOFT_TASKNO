import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();
  const { token } = useAuth();
  const navigate = useNavigate();

  const shipping = subtotal >= 75 || subtotal === 0 ? 0 : 9.99;
  const total = subtotal + shipping;

  function handleCheckout() {
    if (!token) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 32, marginBottom: 16 }}>Your cart is empty</h1>
        <p style={{ color: 'var(--moss)', marginBottom: 24 }}>Nothing here yet &mdash; go find some gear.</p>
        <Link to="/products" className="btn btn-primary">
          Shop Gear
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '48px 24px 80px' }}>
      <h1 style={{ fontSize: 40, marginBottom: 32 }}>Your Cart</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.map((item) => (
            <div
              key={item.product}
              className="card"
              style={{ display: 'flex', gap: 16, padding: 16, alignItems: 'center' }}
            >
              <img
                src={item.image}
                alt={item.name}
                style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
              />
              <div style={{ flex: 1 }}>
                <Link to={`/products/${item.slug}`} style={{ fontSize: 18, fontWeight: 600 }}>
                  {item.name}
                </Link>
                <div className="price" style={{ marginTop: 4 }}>${item.price.toFixed(2)}</div>
              </div>
              <div className="form-field" style={{ marginBottom: 0, width: 80 }}>
                <input
                  type="number"
                  min={1}
                  max={item.stock || 99}
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.product, Number(e.target.value))}
                />
              </div>
              <div className="price" style={{ width: 80, textAlign: 'right' }}>
                ${(item.price * item.quantity).toFixed(2)}
              </div>
              <button
                onClick={() => removeItem(item.product)}
                className="btn btn-outline"
                style={{ padding: '8px 12px' }}
                aria-label={`Remove ${item.name}`}
              >
                &times;
              </button>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 24, height: 'fit-content' }}>
          <h2 style={{ fontSize: 22, marginBottom: 20 }}>Order Summary</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, color: 'var(--moss)' }}>
            <span>Subtotal</span>
            <span className="price">${subtotal.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, color: 'var(--moss)' }}>
            <span>Shipping</span>
            <span className="price">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: '1px solid var(--line)',
              paddingTop: 16,
              marginBottom: 24,
              fontSize: 18
            }}
          >
            <span>Total</span>
            <span className="price">${total.toFixed(2)}</span>
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
