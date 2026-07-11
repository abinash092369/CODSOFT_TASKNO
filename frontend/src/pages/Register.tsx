import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ padding: '64px 24px', maxWidth: 440 }}>
      <span className="eyebrow">Join Basecamp</span>
      <h1 style={{ fontSize: 36, margin: '8px 0 32px' }}>Create Account</h1>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 24 }}>
        {error && <p className="error-text" style={{ marginBottom: 16 }}>{error}</p>}

        <div className="form-field">
          <label>Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="form-field">
          <label>Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="form-field">
          <label>Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account'}
        </button>

        <p style={{ marginTop: 20, fontSize: 14, color: 'var(--moss)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--blaze)' }}>Sign in</Link>
        </p>
      </form>
    </div>
  );
}
