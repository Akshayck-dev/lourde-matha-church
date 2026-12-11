import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { NAV_GROUPS, NAV_ITEMS } from '../config/modules';
import { TOKEN_KEY } from '../api/client';
import Icon from './Icon';
import Toast from './Toast';

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  // Mobile menu: collapsed by default so the nav does not eat half the
  // viewport; the toggle lives in the brand row.
  const [navOpen, setNavOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    navigate('/login');
  };

  // Breadcrumb: "Church CMS / <current page>".
  const current =
    NAV_ITEMS.find((item) => item.path === location.pathname) ||
    (location.pathname === '/' ? { label: 'Dashboard' } : null);
  const crumb = current ? current.label : '';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark" aria-hidden="true">
            ✝
          </div>
          <div>
            <div className="sidebar-brand-name">Lourde Matha Church</div>
            <div className="sidebar-brand-sub">Thalayanad</div>
          </div>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={navOpen}
            aria-controls="cms-nav"
            aria-label={navOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setNavOpen((v) => !v)}
          >
            <Icon name={navOpen ? 'close' : 'menu'} />
          </button>
        </div>
        <nav id="cms-nav" className={`sidebar-nav${navOpen ? ' open' : ''}`} aria-label="CMS navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.group}>
              <h2 className="sidebar-nav-group">{group.group}</h2>
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setNavOpen(false)}
                  className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                >
                  <Icon name={item.icon} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="sidebar-foot-label">Church CMS</div>
          <button type="button" className="btn btn-ghost btn-block" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="crumb">
            Church CMS <span aria-hidden="true">/</span> <strong>{crumb}</strong>
          </div>
          <a
            className="site-link"
            href="https://lourdemathathalayanad.in"
            target="_blank"
            rel="noopener noreferrer"
          >
            View website ↗
          </a>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
      <Toast />
    </div>
  );
}
