import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  const linkStyle = ({ isActive }: { isActive: boolean }) => ({
    padding: '10px 18px',
    borderRadius: 4,
    background: isActive ? 'var(--blaze)' : 'transparent',
    color: isActive ? 'var(--ink)' : 'var(--paper)',
    fontFamily: 'var(--font-display)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.03em',
    fontWeight: 700
  });

  return (
    <div className="container" style={{ padding: '48px 24px 80px' }}>
      <span className="eyebrow">Admin</span>
      <h1 style={{ fontSize: 40, marginBottom: 24 }}>Control Room</h1>

      <nav style={{ display: 'flex', gap: 8, marginBottom: 32, borderBottom: '1px solid var(--line)', paddingBottom: 16 }}>
        <NavLink to="/admin/products" style={linkStyle}>
          Products
        </NavLink>
        <NavLink to="/admin/orders" style={linkStyle}>
          Orders
        </NavLink>
      </nav>

      <Outlet />
    </div>
  );
}
