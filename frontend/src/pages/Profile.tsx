import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import { Address } from '@/types';

type ActiveTab = 'personal' | 'security' | 'danger';

export default function Profile() {
  const { user, token, setUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('personal');
  const [sessions, setSessions] = useState<any[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [avatarLoading, setAvatarLoading] = useState(false);

  // Forms
  const profileForm = useForm({
    defaultValues: {
      name: user?.name || '',
      line1: user?.address?.line1 || '',
      line2: user?.address?.line2 || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      postalCode: user?.address?.postalCode || '',
      country: user?.address?.country || ''
    }
  });

  const passwordForm = useForm({
    defaultValues: { oldPassword: '', newPassword: '', confirmPassword: '' }
  });

  // Fetch active sessions
  useEffect(() => {
    if (activeTab === 'security') {
      setLoadingSessions(true);
      api
        .getSessions(token)
        .then((data) => setSessions(data.sessions))
        .catch(() => {})
        .finally(() => setLoadingSessions(false));
    }
  }, [activeTab, token]);

  async function onUpdateProfile(data: any) {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const address: Address = {
        line1: data.line1,
        line2: data.line2,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country
      };
      const res = await api.updateProfile({ name: data.name, address }, token);
      setUser(res.user);
      setSuccessMsg('Profile updated successfully.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile.');
    }
  }

  async function onChangePassword(data: any) {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.changePassword(
        { oldPassword: data.oldPassword, newPassword: data.newPassword },
        token
      );
      setSuccessMsg('Password changed successfully.');
      passwordForm.reset();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to change password.');
    }
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    // Check type
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setErrorMsg('Only JPEG, JPG, and PNG images are allowed.');
      return;
    }
    // Check size < 2MB
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Image size must be less than 2MB.');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    setErrorMsg('');
    setSuccessMsg('');
    setAvatarLoading(true);

    try {
      const res = await api.uploadAvatar(formData, token);
      setUser(res.user);
      setSuccessMsg('Avatar updated successfully.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to upload avatar.');
    } finally {
      setAvatarLoading(false);
    }
  }

  async function handleDeactivate() {
    if (
      !window.confirm(
        'Are you sure you want to deactivate your account? You will be signed out and unable to log in until reactivated by support.'
      )
    ) {
      return;
    }
    try {
      await api.deactivateAccount(token);
      await logout();
    } catch (err: any) {
      setErrorMsg(err.message || 'Deactivation failed.');
    }
  }

  async function handleDeleteAccount() {
    if (
      !window.confirm(
        'CRITICAL WARNING: Are you sure you want to permanently delete your account? This action is irreversible and all your data will be deleted.'
      )
    ) {
      return;
    }
    try {
      await api.deleteAccount(token);
      await logout();
    } catch (err: any) {
      setErrorMsg(err.message || 'Delete account failed.');
    }
  }

  const passwordStrengthRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  return (
    <div className="container" style={{ padding: '48px 24px 80px' }}>
      <div style={{ marginBottom: 32 }}>
        <span className="eyebrow">Account setting</span>
        <h1 style={{ fontSize: 40 }}>Member Profile</h1>
      </div>

      {errorMsg && <p className="error-text" style={{ marginBottom: 20 }}>{errorMsg}</p>}
      {successMsg && <p style={{ color: 'var(--moss)', marginBottom: 20, fontWeight: 500 }}>{successMsg}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 48, alignItems: 'start' }}>
        {/* Sidebar Avatar & Tabs */}
        <div>
          <div className="card" style={{ padding: 24, textAlign: 'center', marginBottom: 24 }}>
            <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 16px', borderRadius: '50%', overflow: 'hidden', background: 'var(--forest-light)' }}>
              <img
                src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || 'User')}`}
                alt={user?.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {avatarLoading && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12 }}>
                  ...
                </div>
              )}
            </div>
            <label className="btn btn-outline" style={{ display: 'inline-block', fontSize: 13, padding: '6px 12px', cursor: 'pointer' }}>
              Upload Photo
              <input type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
            </label>
            <div style={{ marginTop: 16 }}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{user?.name}</h3>
              <p style={{ fontSize: 13, color: 'var(--moss)' }}>{user?.email}</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              onClick={() => setActiveTab('personal')}
              className={activeTab === 'personal' ? 'btn btn-primary' : 'btn btn-outline'}
              style={{ justifyContent: 'flex-start', textAlign: 'left' }}
            >
              Personal Details
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={activeTab === 'security' ? 'btn btn-primary' : 'btn btn-outline'}
              style={{ justifyContent: 'flex-start', textAlign: 'left' }}
            >
              Security & Sessions
            </button>
            <button
              onClick={() => setActiveTab('danger')}
              className={activeTab === 'danger' ? 'btn btn-primary' : 'btn btn-outline'}
              style={{ justifyContent: 'flex-start', textAlign: 'left', borderColor: 'var(--blaze)' }}
            >
              Danger Zone
            </button>
          </div>
        </div>

        {/* Form Panel */}
        <div className="card" style={{ padding: 32 }}>
          {activeTab === 'personal' && (
            <form onSubmit={profileForm.handleSubmit(onUpdateProfile)}>
              <h2 style={{ fontSize: 24, marginBottom: 24 }}>Personal Details</h2>

              <div className="form-field">
                <label>Full Name</label>
                <input
                  type="text"
                  {...profileForm.register('name', { required: 'Name is required' })}
                />
                {profileForm.formState.errors.name && (
                  <span className="error-text">{profileForm.formState.errors.name.message}</span>
                )}
              </div>

              <h3 style={{ fontSize: 18, margin: '24px 0 16px' }}>Shipping Address</h3>

              <div className="form-field">
                <label>Address line 1</label>
                <input type="text" {...profileForm.register('line1')} />
              </div>
              <div className="form-field">
                <label>Address line 2</label>
                <input type="text" {...profileForm.register('line2')} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-field">
                  <label>City</label>
                  <input type="text" {...profileForm.register('city')} />
                </div>
                <div className="form-field">
                  <label>State / Province</label>
                  <input type="text" {...profileForm.register('state')} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-field">
                  <label>Postal Code</label>
                  <input type="text" {...profileForm.register('postalCode')} />
                </div>
                <div className="form-field">
                  <label>Country</label>
                  <input type="text" {...profileForm.register('country')} />
                </div>
              </div>

              <button className="btn btn-primary" style={{ marginTop: 8 }}>
                Save Profile
              </button>
            </form>
          )}

          {activeTab === 'security' && (
            <div>
              <form onSubmit={passwordForm.handleSubmit(onChangePassword)} style={{ marginBottom: 40 }}>
                <h2 style={{ fontSize: 24, marginBottom: 24 }}>Change Password</h2>

                <div className="form-field">
                  <label>Current Password</label>
                  <input
                    type="password"
                    {...passwordForm.register('oldPassword', { required: 'Current password is required' })}
                  />
                  {passwordForm.formState.errors.oldPassword && (
                    <span className="error-text">{passwordForm.formState.errors.oldPassword.message}</span>
                  )}
                </div>

                <div className="form-field">
                  <label>New Password</label>
                  <input
                    type="password"
                    {...passwordForm.register('newPassword', {
                      required: 'New password is required',
                      pattern: {
                        value: passwordStrengthRegex,
                        message: 'Must contain 8+ characters, 1 uppercase, 1 lowercase, 1 number, and 1 special symbol.'
                      }
                    })}
                  />
                  {passwordForm.formState.errors.newPassword && (
                    <span className="error-text">{passwordForm.formState.errors.newPassword.message}</span>
                  )}
                </div>

                <div className="form-field">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    {...passwordForm.register('confirmPassword', {
                      required: 'Confirm password is required',
                      validate: (v) => v === passwordForm.watch('newPassword') || 'Passwords do not match'
                    })}
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <span className="error-text">{passwordForm.formState.errors.confirmPassword.message}</span>
                  )}
                </div>

                <button className="btn btn-primary">Update Password</button>
              </form>

              <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '32px 0' }} />

              <h2 style={{ fontSize: 24, marginBottom: 16 }}>Session Login History</h2>
              <p style={{ color: 'var(--moss)', marginBottom: 20, fontSize: 14 }}>
                Review active session history endpoints that accessed your account settings.
              </p>

              {loadingSessions ? (
                <p style={{ color: 'var(--moss)', fontFamily: 'var(--font-mono)' }}>Loading sessions...</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {sessions.map((sess, idx) => (
                    <div key={idx} className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, background: 'var(--ink)' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{sess.userAgent.split(' ')[0]} &middot; IP: {sess.ip}</div>
                        <div style={{ color: 'var(--moss)', fontSize: 11, marginTop: 4 }}>
                          {new Date(sess.timestamp).toLocaleString()}
                        </div>
                      </div>
                      <span className="badge" style={{ background: idx === 0 ? 'var(--moss)' : 'var(--line)', color: idx === 0 ? '#fff' : 'var(--paper)' }}>
                        {idx === 0 ? 'Current Session' : 'Logged Session'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'danger' && (
            <div>
              <h2 style={{ fontSize: 24, marginBottom: 16, color: 'var(--blaze)' }}>Deactivate or Delete Account</h2>
              <p style={{ color: 'var(--moss)', marginBottom: 32, fontSize: 14 }}>
                Warning: Deactivating hides your profile details until contact. Deleting completely wipes your record.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="card" style={{ padding: 20, borderColor: 'var(--blaze)' }}>
                  <h3 style={{ fontSize: 18, marginBottom: 8 }}>Deactivate Account</h3>
                  <p style={{ fontSize: 13, color: 'var(--moss)', marginBottom: 16 }}>
                    Deactivating your account will disable your profile immediately and log out all active sessions.
                  </p>
                  <button onClick={handleDeactivate} className="btn btn-outline" style={{ borderColor: 'var(--blaze)', color: 'var(--blaze)' }}>
                    Deactivate Account
                  </button>
                </div>

                <div className="card" style={{ padding: 20, background: 'rgba(230,95,43,0.05)', borderColor: 'var(--blaze)' }}>
                  <h3 style={{ fontSize: 18, marginBottom: 8, color: 'var(--blaze)' }}>Permanently Delete Account</h3>
                  <p style={{ fontSize: 13, color: 'var(--moss)', marginBottom: 16 }}>
                    This action is final. Your profile, shipping address, and past orders will be completely erased.
                  </p>
                  <button onClick={handleDeleteAccount} className="btn btn-primary" style={{ background: 'var(--blaze)', borderColor: 'var(--blaze)' }}>
                    Delete My Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
