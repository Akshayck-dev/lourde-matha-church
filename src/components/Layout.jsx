import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { NAV_GROUPS, NAV_ITEMS } from '../config/modules';
import { TOKEN_KEY } from '../api/client';
import Icon from './Icon';
import Toast from './Toast';

const CURRENT_YEAR = new Date().getFullYear();

function ChurchIllustration() {
  return (
    <svg
      className="sidebar-church"
      viewBox="0 0 180 118"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M90 4v18M82 12h16" />
      <path d="M90 22 55 52h70L90 22Z" />
      <path d="M64 45v58M116 45v58M55 52v51M125 52v51" />
      <path d="M42 68 64 52l10 8M138 68l-22-16-10 8" />
      <path d="M42 68v35M138 68v35M42 103h96" />
      <path d="M78 103V78a12 12 0 0 1 24 0v25" />
      <circle cx="90" cy="58" r="7" />
      <path d="M90 51v14M83 58h14" />
      <path d="M50 91V79a5 5 0 0 1 10 0v12M120 91V79a5 5 0 0 1 10 0v12" />
      <path d="M28 108h124M42 114h96" />
    </svg>
  );
}

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  // The same hamburger has two jobs: on desktop it collapses the sidebar
  // to an icon rail; on mobile it opens the navigation drawer.
  const [navOpen, setNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [adminMenuPath, setAdminMenuPath] = useState(null);
  const adminMenuRef = useRef(null);
  const adminOpen = adminMenuPath === location.pathname;

  const logout = () => {
    setAdminMenuPath(null);
    setNavOpen(false);
    localStorage.removeItem(TOKEN_KEY);
    navigate('/login');
  };

  const toggleNavigation = () => {
    if (window.matchMedia('(max-width: 760px)').matches) {
      setNavOpen((open) => !open);
    } else {
      setSidebarCollapsed((collapsed) => !collapsed);
    }
  };

  useEffect(() => {
    if (!adminOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!adminMenuRef.current?.contains(event.target)) setAdminMenuPath(null);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setAdminMenuPath(null);
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [adminOpen]);

  useEffect(() => {
    if (!navOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setNavOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [navOpen]);

  // Breadcrumb: "Church CMS / <current page>".
  const current =
    NAV_ITEMS.find((item) => item.path === location.pathname) ||
    (location.pathname === '/' ? { label: 'Dashboard' } : null);
  const crumb = current ? current.label : '';

  return (
    <div className={`app-shell${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
      {navOpen ? (
        <button
          type="button"
          className="nav-backdrop"
          aria-label="Close menu"
          onClick={() => setNavOpen(false)}
        />
      ) : null}

      <aside className={`sidebar${navOpen ? ' nav-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo-wrap">
            <img
              className="sidebar-logo"
              src="/logo-our-lady.png"
              alt=""
              width="76"
              height="76"
            />
          </div>
          <div className="sidebar-brand-text">
            <div className="sidebar-brand-name">Lourde Matha Church</div>
            <div className="sidebar-brand-sub">Thalayanad</div>
          </div>
        </div>

        <nav id="cms-nav" className="sidebar-nav" aria-label="CMS navigation">
          {NAV_GROUPS.map((group) => (
            <div className="sidebar-nav-section" key={group.group}>
              <h2 className="sidebar-nav-group">{group.group}</h2>
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setNavOpen(false)}
                  aria-label={item.label}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                >
                  <Icon name={item.icon} />
                  <span className="sidebar-link-label">{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <ChurchIllustration />

        <div className="sidebar-foot">
          <button
            type="button"
            className="sidebar-logout"
            onClick={logout}
            aria-label="Log out"
            title={sidebarCollapsed ? 'Log out' : undefined}
          >
            <Icon name="logout" />
            <span className="sidebar-link-label">Log out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="nav-toggle"
              aria-expanded={navOpen || sidebarCollapsed}
              aria-controls="cms-nav"
              aria-label={navOpen ? 'Close menu' : 'Toggle menu'}
              onClick={toggleNavigation}
            >
              <Icon name={navOpen ? 'close' : 'menu'} />
            </button>
            <div className="crumb" title={crumb ? `Church CMS / ${crumb}` : 'Church CMS'}>
              <span className="crumb-root">Church CMS</span>
              <span className="crumb-separator" aria-hidden="true">/</span>
              <strong>{crumb}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="admin-menu" ref={adminMenuRef}>
              <button
                type="button"
                className="admin-menu-button"
                aria-haspopup="menu"
                aria-expanded={adminOpen}
                onClick={() => setAdminMenuPath(adminOpen ? null : location.pathname)}
              >
                <span className="admin-avatar" aria-hidden="true">A</span>
                <span className="admin-name">Admin</span>
                <Icon name="chevron" className="icon admin-chevron" />
              </button>
              {adminOpen ? (
                <div className="admin-dropdown" role="menu">
                  <button type="button" role="menuitem" onClick={logout}>
                    <Icon name="logout" />
                    Log out
                  </button>
                </div>
              ) : null}
            </div>
            <span className="topbar-divider" aria-hidden="true" />
            <a
              className="site-link"
              href="https://lourdemathathalayanad.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>View website</span>
              <Icon name="external" className="icon site-link-icon" />
            </a>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>

        <footer className="app-footer">
          <span>© {CURRENT_YEAR} WebAppOrbis. All Rights Reserved.</span>
          <span className="app-footer-separator" aria-hidden="true">|</span>
          <span className="app-footer-credit">
            Developed by
            <span className="webapporbis-mark" aria-hidden="true">◎</span>
            <strong>WebAppOrbis</strong>
          </span>
        </footer>
      </div>
      <Toast />
    </div>
  );
}
