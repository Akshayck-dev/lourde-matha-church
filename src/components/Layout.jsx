import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { NAV_ITEMS } from '../config/modules';
import { DEMO_NOTE, isDemoMode, disableDemoMode } from '../api/demo';

export default function Layout() {
  const navigate = useNavigate();

  const logout = () => {
    // Clears both the token and the demo flag.
    disableDemoMode();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark">✝</div>
          <div>
            <div className="sidebar-brand-name">Lourde Matha Church</div>
            <div className="sidebar-brand-sub">CMS Admin · Thalayanad</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button type="button" className="btn btn-ghost btn-block" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <span className="topbar-title">Church CMS</span>
          <span className="topbar-note">lourdemathathalayanad.in</span>
        </header>
        {isDemoMode() ? (
          <div className="demo-banner">DEMO MODE — sample data · {DEMO_NOTE}</div>
        ) : null}
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
