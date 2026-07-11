import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '@/services/api';

interface ResetPasswordForm {
  password: any;
  confirmPassword: any;
}

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<ResetPasswordForm>();
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const token = searchParams.get('token');

  async function onSubmit(data: ResetPasswordForm) {
    if (!token) {
      setErrorMsg('Reset token is missing from the URL.');
      return;
    }
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await api.resetPassword({ token, password: data.password });
      setSuccessMsg(res.message || 'Password reset successfully.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const passwordStrengthRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  return (
    <div className="container" style={{ padding: '64px 24px', maxWidth: 440 }}>
      <span className="eyebrow">Security configuration</span>
      <h1 style={{ fontSize: 36, margin: '8px 0 32px' }}>Reset Password</h1>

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
            {errorMsg && <p className="error-text" style={{ marginBottom: 16 }}>{errorMsg}</p>}

            <div className="form-field">
              <label>New Password</label>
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

            <div className="form-field">
              <label>Confirm Password</label>
              <input
                type="password"
                {...register('confirmPassword', {
                  required: 'Confirm password is required',
                  validate: (val) => val === watch('password') || 'Passwords do not match'
                })}
              />
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword.message}</span>}
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Resetting password...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
