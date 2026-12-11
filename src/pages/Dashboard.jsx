import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getNews, getEvents, getNotifications, getSliders,
  getGalleryAlbums, getParishAdministration, getMediaAssets,
} from '../api/services';
import { asList } from '../utils/helpers';
import Icon from '../components/Icon';

// Live counts per section. Gallery Images has no list endpoint and the
// API returns 500 for it, so its card always shows "—".
const CARDS = [
  { label: 'News', path: '/news', icon: 'news', tile: '', fetch: getNews },
  { label: 'Events', path: '/events', icon: 'events', tile: 'purple', fetch: getEvents },
  { label: 'Notifications', path: '/notifications', icon: 'notifications', tile: 'gold', fetch: getNotifications },
  { label: 'Homepage Sliders', path: '/sliders', icon: 'sliders', tile: '', fetch: getSliders },
  { label: 'Gallery Albums', path: '/albums', icon: 'albums', tile: 'gold', fetch: getGalleryAlbums },
  { label: 'Gallery Images', path: '/gallery-images', icon: 'images', tile: 'purple', fetch: null },
  { label: 'Parish Administration', path: '/administration', icon: 'administration', tile: 'green', fetch: getParishAdministration },
  { label: 'Media Library', path: '/media', icon: 'media', tile: 'green', fetch: getMediaAssets },
];

export default function Dashboard() {
  const [counts, setCounts] = useState({});
  const [failed, setFailed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const fetchable = CARDS.filter((c) => c.fetch);
    Promise.allSettled(fetchable.map((c) => c.fetch())).then((results) => {
      if (cancelled) return;
      const nextCounts = {};
      const nextFailed = [];
      results.forEach((result, i) => {
        if (result.status === 'fulfilled') {
          nextCounts[fetchable[i].label] = asList(result.value).length;
        } else {
          nextFailed.push(fetchable[i].label);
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
      <section className="hero">
        <div className="arch" aria-hidden="true">
          ✝
        </div>
        <div>
          <span className="eyebrow">Parish website management</span>
          <h1>Dashboard</h1>
          <p>Manage news, events, galleries and parish information.</p>
        </div>
      </section>

      <div className="section">
        <h2>Website content</h2>
      </div>
      <div className="grid">
        {CARDS.map((card) => (
          <Link key={card.path} to={card.path} className="card">
            <span className={`tile${card.tile ? ` ${card.tile}` : ''}`}>
              <Icon name={card.icon} />
            </span>
            <span className="count">
              {card.fetch == null ? '—' : loading ? '…' : failed.includes(card.label) ? '—' : counts[card.label] ?? '—'}
            </span>
            <strong>{card.label}</strong>
            <small>Open section ↗</small>
          </Link>
        ))}
      </div>
    </div>
  );
}
