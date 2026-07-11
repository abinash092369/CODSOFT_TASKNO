import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Order } from '@/types';

export default function Orders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getMyOrders(token)
      .then((data) => setOrders(data.orders))
      .catch((err: any) => setError(err.message));
  }, [token]);

  return (
    <div className="container" style={{ padding: '48px 24px 80px', maxWidth: 800 }}>
      <h1 style={{ fontSize: 40, marginBottom: 32 }}>Your Orders</h1>

      {error && <p className="error-text">{error}</p>}

      {orders.length === 0 && !error && (
        <p style={{ color: 'var(--moss)' }}>
          No orders yet. <Link to="/products" style={{ color: 'var(--blaze)' }}>Start shopping</Link>.
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {orders.map((order) => (
          <Link
            key={order._id}
            to={`/order-confirmation/${order._id}`}
            className="card"
            style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--moss)' }}>
                #{order._id.slice(-8).toUpperCase()} &middot; {new Date(order.createdAt).toLocaleDateString()}
              </div>
              <div style={{ marginTop: 6 }}>{order.items.length} item(s)</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="price" style={{ fontSize: 18 }}>${order.total.toFixed(2)}</div>
              <span className="badge">{order.paymentStatus}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
