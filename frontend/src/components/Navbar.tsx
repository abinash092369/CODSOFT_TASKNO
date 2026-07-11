import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header
      style={{
        borderBottom: '1px solid var(--line)',
        position: 'sticky',
        top: 0,
        background: 'var(--ink)',
        zIndex: 20
      }}
    >
      <div
        className="container"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72 }}
      >
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 10,
              height: 10,
              background: 'var(--blaze)',
              display: 'inline-block',
              transform: 'rotate(45deg)'
            }}
          />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, letterSpacing: '0.03em' }}>
            BASECAMP
          </span>
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Link to="/products" className="eyebrow">
            Shop
          </Link>
          {user ? (
            <>
              <Link to="/orders" className="eyebrow">
                Orders
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin/products" className="eyebrow" style={{ color: 'var(--blaze)' }}>
                  Admin
                </Link>
              )}
              <Link to="/profile" className="eyebrow" style={{ color: 'var(--moss)' }}>
                {user.name.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '8px 16px' }}>
                Log out
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-outline" style={{ padding: '8px 16px' }}>
              Sign in
            </Link>
          )}
          <Link to="/cart" className="btn btn-primary" style={{ padding: '8px 16px' }}>
            Cart {itemCount > 0 ? `(${itemCount})` : ''}
          </Link>
        </nav>
      </div>
    </header>
  );
}
