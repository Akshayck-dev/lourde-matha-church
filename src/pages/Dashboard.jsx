import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getNews, getEvents, getNotifications, getSliders,
  getGalleryAlbums, getParishAdministration, getMediaAssets,
} from '../api/services';
import { asList } from '../utils/helpers';
import { API_BASE_URL } from '../api/client';
import { isDemoMode } from '../api/demo';

const CARDS = [
  { label: 'News', path: '/news', fetch: getNews },
  { label: 'Events', path: '/events', fetch: getEvents },
  { label: 'Notifications', path: '/notifications', fetch: getNotifications },
  { label: 'Homepage Sliders', path: '/sliders', fetch: getSliders },
  { label: 'Gallery Albums', path: '/albums', fetch: getGalleryAlbums },
  { label: 'Parish Administration', path: '/administration', fetch: getParishAdministration },
  { label: 'Media Library', path: '/media', fetch: getMediaAssets },
];

export default function Dashboard() {
  const [counts, setCounts] = useState({});
  const [failed, setFailed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.allSettled(CARDS.map((c) => c.fetch())).then((results) => {
      if (cancelled) return;
      const nextCounts = {};
      const nextFailed = [];
      results.forEach((result, i) => {
        if (result.status === 'fulfilled') {
          nextCounts[CARDS[i].label] = asList(result.value).length;
        } else {
          nextFailed.push(CARDS[i].label);
        }
      });
      setCounts(nextCounts);
      setFailed(nextFailed);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Manage the Lourde Matha Church website content.</p>
        </div>
      </div>

      <div className="api-status card">
        <div>
          <strong>API:</strong> <code>{API_BASE_URL}</code>
        </div>
        {loading ? (
          <span className="muted">Checking…</span>
        ) : isDemoMode() ? (
          <span className="badge badge-demo">Demo mode — sample data, not connected to the real API</span>
        ) : failed.length === CARDS.length ? (
          <span className="badge badge-no">Unreachable — the API is not responding. Content cannot be loaded or saved until it is back.</span>
        ) : failed.length > 0 ? (
          <span className="badge badge-no">Some sections failed to load: {failed.join(', ')}</span>
        ) : (
          <span className="badge badge-yes">Connected</span>
        )}
      </div>

      <div className="dash-grid">
        {CARDS.map((card) => (
          <Link key={card.path} to={card.path} className="card dash-card">
            <div className="dash-count">
              {loading ? '…' : failed.includes(card.label) ? '—' : counts[card.label] ?? '—'}
            </div>
            <div className="dash-label">{card.label}</div>
            <div className="dash-link">Manage →</div>
          </Link>
        ))}
        <Link to="/gallery-images" className="card dash-card">
          <div className="dash-count">—</div>
          <div className="dash-label">Gallery Images</div>
          <div className="dash-link">Manage →</div>
        </Link>
      </div>

      <div className="card mt-16">
        <h2 className="card-title">What this admin manages</h2>
        <p className="muted">
          News, Events, Notifications (homepage ticker), Homepage Sliders (hero),
          Gallery Albums and Images, Parish Administration, and the Media Library.
          Holy Mass Schedule and Gallery Categories are not part of the CMS API and
          stay hardcoded on the website.
        </p>
      </div>
    </div>
  );
}
