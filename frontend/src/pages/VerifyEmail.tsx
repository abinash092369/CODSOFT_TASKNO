import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '@/services/api';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token is missing.');
      return;
    }

    api
      .verifyEmail(token)
      .then((data) => {
        setStatus('success');
        setMessage(data.message || 'Email verified successfully.');
      })
      .catch((err: any) => {
        setStatus('error');
        setMessage(err.message || 'Verification failed. The token may be invalid or expired.');
      });
  }, [token]);

  return (
    <div className="container" style={{ padding: '80px 24px', maxWidth: 480, textAlign: 'center' }}>
      <div className="card" style={{ padding: 40 }}>
        {status === 'loading' && (
          <>
            <span className="eyebrow" style={{ color: 'var(--moss)' }}>Authentication</span>
            <h1 style={{ fontSize: 28, margin: '12px 0' }}>Verifying Your Email</h1>
            <p style={{ color: 'var(--moss)', fontFamily: 'var(--font-mono)' }}>Contacting security server...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <span className="eyebrow" style={{ color: 'var(--moss)' }}>Account Activated</span>
            <h1 style={{ fontSize: 28, margin: '12px 0', color: 'var(--moss)' }}>Verification Complete!</h1>
            <p style={{ color: 'var(--moss)', marginBottom: 24 }}>{message}</p>
            <Link to="/login" className="btn btn-primary" style={{ display: 'inline-block', width: '100%' }}>
              Sign In
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <span className="eyebrow" style={{ color: 'var(--blaze)' }}>Verification Failed</span>
            <h1 style={{ fontSize: 28, margin: '12px 0', color: 'var(--blaze)' }}>Invalid Token</h1>
            <p style={{ color: 'var(--moss)', marginBottom: 24 }}>{message}</p>
            <Link to="/products" className="btn btn-outline" style={{ display: 'inline-block', width: '100%' }}>
              Return to Shop
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
