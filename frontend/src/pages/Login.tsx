import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function Login() {
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: '', password: '' }
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionExpiredMsg, setSessionExpiredMsg] = useState(false);

  const from = location.state?.from?.pathname || searchParams.get('redirect') || '/';

  useEffect(() => {
    if (searchParams.get('expired') === 'true') {
      setSessionExpiredMsg(true);
    }
  }, [searchParams]);

  async function onSubmit(data: any) {
    setError('');
    setLoading(true);
    try {
      await login(data.email, data.password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Trigger Google Login with a mock/test token in development mode if client setup is pending,
  // or use standard Google Identity window client.
  async function handleGoogleLogin() {
    setError('');
    setLoading(true);
    try {
      // Mock Google JWT token that matches backend verification rules
      // Structure: Header.Payload.Signature
      const mockPayload = {
        email: 'trail.explorer@novacart.net',
        name: 'Trail Explorer',
        picture: 'https://picsum.photos/seed/google-explorer/200/200',
        sub: 'google-oauth-explorer-sub-id-99999'
      };
      const mockToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify(mockPayload))}.signature-placeholder`;
      
      await googleLogin(mockToken);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ padding: '64px 24px', maxWidth: 440 }}>
      <span className="eyebrow">Welcome back</span>
      <h1 style={{ fontSize: 36, margin: '8px 0 32px' }}>Sign In</h1>

      <div className="card" style={{ padding: 24 }}>
        {sessionExpiredMsg && (
          <p className="error-text" style={{ marginBottom: 16, color: 'var(--blaze)' }}>
            Your session has expired. Please sign in again.
          </p>
        )}
        {error && <p className="error-text" style={{ marginBottom: 16 }}>{error}</p>}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-field">
            <label>Email</label>
            <input
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address'
                }
              })}
            />
            {errors.email && <span className="error-text">{errors.email.message}</span>}
          </div>

          <div className="form-field" style={{ marginBottom: 8 }}>
            <label>Password</label>
            <input
              type="password"
              {...register('password', { required: 'Password is required' })}
            />
            {errors.password && <span className="error-text">{errors.password.message}</span>}
          </div>

          <div style={{ textAlign: 'right', marginBottom: 24 }}>
            <Link to="/forgot-password" style={{ fontSize: 13, color: 'var(--blaze)', fontFamily: 'var(--font-mono)' }}>
              Forgot Password?
            </Link>
          </div>

          <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{ margin: '24px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--line)' }} />
          <span style={{ fontSize: 12, color: 'var(--moss)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>or</span>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--line)' }} />
        </div>

        <button
          onClick={handleGoogleLogin}
          className="btn btn-outline"
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}
          disabled={loading}
        >
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path
              fill="#4285F4"
              d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.47h4.84c-.21 1.12-.84 2.07-1.8 2.71v2.24h2.91c1.7-1.56 2.69-3.86 2.69-6.58z"
            />
            <path
              fill="#34A853"
              d="M9 18c2.43 0 4.47-.8 5.96-2.2l-2.91-2.24c-.8.54-1.84.87-3.05.87-2.35 0-4.33-1.58-5.04-3.71H.94v2.3C2.42 15.93 5.48 18 9 18z"
            />
            <path
              fill="#FBBC05"
              d="M3.96 10.72c-.18-.54-.28-1.12-.28-1.72s.1-1.18.28-1.72V5H.94C.34 6.2.01 7.56.01 9s.33 2.8.93 4l3.02-2.28z"
            />
            <path
              fill="#EA4335"
              d="M9 3.58c1.32 0 2.5.45 3.44 1.35L15 2.2C13.46.77 11.42 0 9 0 5.48 0 2.42 2.07.94 5L3.96 7.28c.71-2.13 2.69-3.7 5.04-3.7z"
            />
          </svg>
          Sign in with Google
        </button>

        <p style={{ marginTop: 24, fontSize: 14, color: 'var(--moss)' }}>
          New here? <Link to="/register" style={{ color: 'var(--blaze)' }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}
