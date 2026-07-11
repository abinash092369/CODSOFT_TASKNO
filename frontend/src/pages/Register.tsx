import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function Register() {
  const { register: registerAuth } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: '', email: '', password: '' }
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  async function onSubmit(data: any) {
    setError('');
    setLoading(true);
    try {
      const res = await registerAuth(data.name, data.email, data.password);
      setSuccessMsg(res.message || 'Registration successful. Check your email to verify.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const passwordStrengthRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  return (
    <div className="container" style={{ padding: '64px 24px', maxWidth: 440 }}>
      <span className="eyebrow">Join Basecamp</span>
      <h1 style={{ fontSize: 36, margin: '8px 0 32px' }}>Create Account</h1>

      <div className="card" style={{ padding: 24 }}>
        {successMsg ? (
          <div>
            <p style={{ color: 'var(--moss)', marginBottom: 20 }}>{successMsg}</p>
            <Link to="/login" className="btn btn-primary" style={{ display: 'inline-block', width: '100%', textAlign: 'center' }}>
              Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            {error && <p className="error-text" style={{ marginBottom: 16 }}>{error}</p>}

            <div className="form-field">
              <label>Name</label>
              <input
                type="text"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <span className="error-text">{errors.name.message}</span>}
            </div>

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

            <div className="form-field">
              <label>Password</label>
              <input
                type="password"
                {...register('password', {
                  required: 'Password is required',
                  pattern: {
                    value: passwordStrengthRegex,
                    message: 'Must contain 8+ characters, 1 uppercase, 1 lowercase, 1 number, and 1 special symbol.'
                  }
                })}
              />
              {errors.password && <span className="error-text">{errors.password.message}</span>}
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        {!successMsg && (
          <p style={{ marginTop: 20, fontSize: 14, color: 'var(--moss)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--blaze)' }}>Sign in</Link>
          </p>
        )}
      </div>
    </div>
  );
}
