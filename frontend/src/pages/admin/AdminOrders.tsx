import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Order } from '@/types';

const STATUSES = ['processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  function loadOrders() {
    setLoading(true);
    api
      .getAllOrders(token)
      .then((data) => setOrders(data.orders))
      .catch((err: any) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleStatusChange(id: string, orderStatus: string) {
    setUpdatingId(id);
    try {
      await api.updateOrderStatus(id, orderStatus, token);
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, orderStatus: orderStatus as any } : o)));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) return <p style={{ color: 'var(--moss)' }}>Loading orders...</p>;
  if (error) return <p className="error-text">{error}</p>;
  if (orders.length === 0) return <p style={{ color: 'var(--moss)' }}>No orders placed yet.</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {orders.map((order) => {
        const userObj = typeof order.user === 'object' ? order.user : null;
        return (
          <div key={order._id} className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--moss)' }}>
                  #{order._id.slice(-8).toUpperCase()} &middot; {new Date(order.createdAt).toLocaleString()}
                </div>
                <div style={{ marginTop: 4 }}>
                  {userObj?.name || 'Unknown'} &middot; {userObj?.email || ''}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="price" style={{ fontSize: 18 }}>${order.total.toFixed(2)}</div>
                <span className="badge">{order.paymentStatus}</span>
              </div>
            </div>

            <div style={{ fontSize: 14, color: 'var(--moss)', marginBottom: 12 }}>
              {order.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}
            </div>

            <div className="form-field" style={{ marginBottom: 0, maxWidth: 220 }}>
              <label>Fulfillment status</label>
              <select
                value={order.orderStatus}
                disabled={updatingId === order._id}
                onChange={(e) => handleStatusChange(order._id, e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );
      })}
    </div>
  );
}
