import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import { Address } from '@/types';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

function PaymentForm({ shippingAddress, onPaid }: { shippingAddress: Address; onPaid: (intent: any, address: Address) => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);
    setError('');

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required'
    });

    if (stripeError) {
      setError(stripeError.message || 'An error occurred during payment');
      setSubmitting(false);
      return;
    }

    onPaid(paymentIntent, shippingAddress);
  }

  return (
    <form onSubmit={handleSubmit} className="card" style={{ padding: 24 }}>
      {error && <p className="error-text" style={{ marginBottom: 16 }}>{error}</p>}
      <PaymentElement />
      <button className="btn btn-primary" style={{ width: '100%', marginTop: 24 }} disabled={!stripe || submitting}>
        {submitting ? 'Processing...' : 'Pay Now'}
      </button>
      <p style={{ marginTop: 12, fontSize: 12, color: 'var(--moss)', fontFamily: 'var(--font-mono)' }}>
        Test mode &mdash; use card 4242 4242 4242 4242, any future date and CVC.
      </p>
    </form>
  );
}

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState<Address>({
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: ''
  });
  const [clientSecret, setClientSecret] = useState('');
  const [error, setError] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  const shipping = subtotal >= 75 || subtotal === 0 ? 0 : 9.99;
  const total = subtotal + shipping;

  useEffect(() => {
    if (items.length === 0) navigate('/cart');
  }, [items, navigate]);

  async function handleContinueToPayment(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const amountInCents = Math.round(total * 100);
      const data = await api.createPaymentIntent({ amount: amountInCents }, token);
      setClientSecret(data.clientSecret);
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handlePaid(paymentIntent: any, shippingAddress: Address) {
    setPlacingOrder(true);
    try {
      const orderPayload = {
        items: items.map((i) => ({ product: i.product, quantity: i.quantity })),
        shippingAddress,
        stripePaymentIntentId: paymentIntent?.id,
        paymentStatus: paymentIntent?.status === 'succeeded' ? 'paid' : 'pending'
      };
      const data = await api.createOrder(orderPayload, token);
      clearCart();
      navigate(`/order-confirmation/${data.order._id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setPlacingOrder(false);
    }
  }

  return (
    <div className="container" style={{ padding: '48px 24px 80px', maxWidth: 900 }}>
      <h1 style={{ fontSize: 40, marginBottom: 32 }}>Checkout</h1>

      {error && <p className="error-text" style={{ marginBottom: 16 }}>{error}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 40 }}>
        <div>
          {!clientSecret ? (
            <form onSubmit={handleContinueToPayment} className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 22, marginBottom: 20 }}>Shipping Address</h2>
              <div className="form-field">
                <label>Address line 1</label>
                <input
                  required
                  value={address.line1 || ''}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Address line 2 (optional)</label>
                <input
                  value={address.line2 || ''}
                  onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-field">
                  <label>City</label>
                  <input
                    required
                    value={address.city || ''}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>State / Province</label>
                  <input
                    required
                    value={address.state || ''}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-field">
                  <label>Postal code</label>
                  <input
                    required
                    value={address.postalCode || ''}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Country</label>
                  <input
                    required
                    value={address.country || ''}
                    onChange={(e) => setAddress({ ...address, country: e.target.value })}
                  />
                </div>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }}>
                Continue to Payment
              </button>
            </form>
          ) : (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <PaymentForm shippingAddress={address} onPaid={handlePaid} />
              {placingOrder && <p style={{ color: 'var(--moss)', marginTop: 12 }}>Placing your order...</p>}
            </Elements>
          )}
        </div>

        <div className="card" style={{ padding: 24, height: 'fit-content' }}>
          <h2 style={{ fontSize: 22, marginBottom: 20 }}>Summary</h2>
          {items.map((i) => (
            <div key={i.product} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
              <span>{i.name} &times; {i.quantity}</span>
              <span className="price">${(i.price * i.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid var(--line)', marginTop: 16, paddingTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: 'var(--moss)' }}>
              <span>Shipping</span>
              <span className="price">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
              <span>Total</span>
              <span className="price">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
