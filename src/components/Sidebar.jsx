import { LOGO } from '../config';

const MENU = [
  ['Main Navigation', [
    ['overview', '📊', 'Dashboard'], ['orders', '📦', 'Orders'], ['products', '🛍️', 'All Products'],
    ['add-product', '➕', 'Add Product'], ['categories', '🏷️', 'Categories'], ['promotions', '🎟️', 'Promotions'],
  ]],
  ['User Management', [['users', '👥', 'Customers']]],
];

export default function Sidebar({ section, open, pending, onSelect, onToggle }) {
  return (
    <>
      <div className="sidebar-backdrop" id="sidebar-backdrop" onClick={onToggle} style={{ display: open ? 'block' : 'none' }} />
      <aside className={`sidebar ${open ? 'mobile-open' : ''}`} id="admin-sidebar">
        <div className="sidebar-brand">
          <div className="brand-content">
            <img src={LOGO} alt="JingJang Logo" className="brand-logo" />
            <div className="brand-info">
              <h1>JingJang Admin</h1>
              <div className="brand-status">
                <span className="status-dot" />
                <span>System Online</span>
              </div>
            </div>
          </div>
          <button type="button" className="btn-sidebar-close" onClick={onToggle} aria-label="Close Sidebar">&times;</button>
        </div>

        <nav className="sidebar-menu">
          {MENU.map(([label, items]) => [
            <div className="menu-label" key={label}>{label}</div>,
            ...items.map(([id, icon, name]) => (
              <a key={id} id={`nav-${id}`} className={`nav-item ${section === id ? 'active' : ''}`} onClick={() => onSelect(id)}>
                <div className="nav-left">
                  <span className="nav-icon">{icon}</span>
                  <span>{name}</span>
                </div>
                {id === 'orders' && pending > 0 && (
                  <span className="nav-badge" id="badge-pending-orders" style={{ display: 'inline-block' }}>{pending}</span>
                )}
              </a>
            )),
          ])}
        </nav>

        <div className="sidebar-footer">
          <a href="https://www.jingjangstore.com" target="_blank" rel="noreferrer" className="btn-storefront">
            <span>🏪</span>
            <span>Open Storefront</span>
          </a>
        </div>
      </aside>
    </>
  );
}
