import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Order } from '@/types';

export default function OrderConfirmation() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api
      .getOrder(id, token)
      .then((data) => setOrder(data.order))
      .catch((err: any) => setError(err.message));
  }, [id, token]);

  if (error) {
    return (
      <div className="container" style={{ padding: '64px 24px' }}>
        <p className="error-text">{error}</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: '64px 24px' }}>
        <p style={{ color: 'var(--moss)' }}>Loading order...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '64px 24px', maxWidth: 640 }}>
      <span className="eyebrow">Order confirmed</span>
      <h1 style={{ fontSize: 36, margin: '8px 0 8px' }}>Thanks for your order!</h1>
      <p style={{ color: 'var(--moss)', marginBottom: 32 }}>
        Order #{order._id.slice(-8).toUpperCase()} &mdash; status: {order.paymentStatus}
      </p>

      <div className="card" style={{ padding: 24, marginBottom: 24 }}>
        {order.items.map((item) => (
          <div
            key={item.product}
            style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}
          >
            <span>{item.name} &times; {item.quantity}</span>
            <span className="price">${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16, marginTop: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--moss)', marginBottom: 8 }}>
            <span>Shipping</span>
            <span className="price">{order.shippingCost === 0 ? 'FREE' : `$${order.shippingCost.toFixed(2)}`}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
            <span>Total</span>
            <span className="price">${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <Link to="/products" className="btn btn-primary">
        Continue Shopping
      </Link>
    </div>
  );
}
