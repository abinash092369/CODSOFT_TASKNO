import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';

interface ForgotPasswordForm {
  email: string;
}

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordForm>();
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function onSubmit(data: ForgotPasswordForm) {
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await api.forgotPassword(data.email);
      setSuccessMsg(res.message || 'If an account exists, a link has been sent.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ padding: '64px 24px', maxWidth: 440 }}>
      <span className="eyebrow">Reset access</span>
      <h1 style={{ fontSize: 36, margin: '8px 0 32px' }}>Forgot Password</h1>

      <div className="card" style={{ padding: 24 }}>
        {successMsg ? (
          <div>
            <p style={{ color: 'var(--moss)', marginBottom: 20 }}>{successMsg}</p>
            <Link to="/login" className="btn btn-outline" style={{ display: 'inline-block', width: '100%', textAlign: 'center' }}>
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            {errorMsg && <p className="error-text" style={{ marginBottom: 16 }}>{errorMsg}</p>}

            <div className="form-field">
              <label>Email Address</label>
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

            <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Sending link...' : 'Send Reset Link'}
            </button>

            <p style={{ marginTop: 20, fontSize: 14, color: 'var(--moss)' }}>
              Remember password? <Link to="/login" style={{ color: 'var(--blaze)' }}>Sign in</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
