import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getNews, getEvents, getNotifications, getSliders,
  getGalleryAlbums, getGalleryImages, getParishAdministration, getMediaAssets,
} from '../api/services';
import { asList } from '../utils/helpers';
import Icon from '../components/Icon';

// Live counts per section. Gallery Images has no global list endpoint,
// so its count is summed per album after albums load.
const CARDS = [
  { key: 'news', label: 'News', path: '/news', icon: 'news', tile: 'blue', fetch: getNews },
  { key: 'events', label: 'Events', path: '/events', icon: 'events', tile: 'purple', fetch: getEvents },
  { key: 'notifications', label: 'Notifications', path: '/notifications', icon: 'notifications', tile: 'gold', fetch: getNotifications },
  { key: 'sliders', label: 'Homepage Sliders', path: '/sliders', icon: 'sliders', tile: 'teal', fetch: getSliders },
  { key: 'albums', label: 'Gallery Albums', path: '/albums', icon: 'albums', tile: 'gold', fetch: getGalleryAlbums },
  { key: 'galleryImages', label: 'Gallery Images', path: '/gallery-images', icon: 'images', tile: 'purple', fetch: null },
  { key: 'administration', label: 'Parish Administration', path: '/administration', icon: 'administration', tile: 'green', fetch: getParishAdministration },
  { key: 'media', label: 'Media Library', path: '/media', icon: 'media', tile: 'green', fetch: getMediaAssets },
];

function validDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 2000) return null;
  return date;
}

function firstValidDate(...values) {
  for (const value of values) {
    const date = validDate(value);
    if (date) return date;
  }
  return null;
}

function latestItem(items, dateForItem) {
  return items.reduce((latest, item) => {
    const date = dateForItem(item);
    if (!date) return latest;
    if (!latest || date > latest.date) return { item, date };
    return latest;
  }, null);
}

function formatActivityDate(date) {
  const day = new Intl.DateTimeFormat(undefined, { day: '2-digit' }).format(date);
  const month = new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date);
  const year = new Intl.DateTimeFormat(undefined, { year: 'numeric' }).format(date);
  const time = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date).replace(/\b(am|pm)\b/i, (match) => match.toUpperCase());
  return `${day} ${month} ${year}, ${time}`;
}

function buildRecentActivity(data) {
  const candidates = [];

  const news = latestItem(data.news || [], (item) => firstValidDate(item.publishedDate, item.createdDate));
  if (news) {
    candidates.push({
      id: `news-${news.item.newsId ?? news.date.toISOString()}`,
      label: 'News published',
      title: news.item.title,
      date: news.date,
      icon: 'news',
      tone: 'blue',
    });
  }

  const event = latestItem(data.events || [], (item) => validDate(item.createdDate));
  if (event) {
    candidates.push({
      id: `event-${event.item.eventId ?? event.date.toISOString()}`,
      label: 'Event added',
      title: event.item.title,
      date: event.date,
      icon: 'events',
      tone: 'purple',
    });
  }

  const administration = latestItem(
    data.administration || [],
    (item) => firstValidDate(item.modifiedDate, item.createdDate),
  );
  if (administration) {
    candidates.push({
      id: `administration-${administration.item.administrationId ?? administration.date.toISOString()}`,
      label: 'Parish administration updated',
      title: administration.item.memberName || administration.item.designation || administration.item.displayTitle,
      date: administration.date,
      icon: 'administration',
      tone: 'green',
    });
  }

  const album = latestItem(data.albums || [], (item) => validDate(item.createdDate));
  if (album) {
    candidates.push({
      id: `album-${album.item.albumId ?? album.date.toISOString()}`,
      label: 'Gallery album created',
      title: album.item.albumName,
      date: album.date,
      icon: 'images',
      tone: 'purple',
    });
  }

  return candidates
    .filter((activity) => activity.title)
    .sort((a, b) => b.date - a.date)
    .slice(0, 4);
}

function buildUpcomingEvents(events) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (events || [])
    .filter((event) => event.isPublished !== false)
    .map((event) => {
      const start = validDate(event.startDate);
      const end = validDate(event.endDate);
      return { event, start, end, effectiveEnd: end || start };
    })
    .filter(({ start, effectiveEnd }) => start && effectiveEnd && effectiveEnd >= today)
    .sort((a, b) => a.start - b.start)
    .slice(0, 3);
}

function HeroWave() {
  return (
    <svg
      className="dashboard-hero-wave"
      viewBox="0 0 1200 72"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 52 C 220 18, 390 66, 610 48 C 830 30, 1010 6, 1200 34 L1200 72 L0 72 Z"
        fill="rgba(255,255,255,.92)"
      />
      <path
        d="M0 46 C 230 12, 400 60, 620 42 C 840 24, 1015 0, 1200 28"
        fill="none"
        stroke="#e9bd62"
        strokeWidth="7"
      />
      <path
        d="M0 55 C 240 24, 410 68, 630 50 C 850 32, 1020 10, 1200 38"
        fill="none"
        stroke="rgba(255,240,190,.9)"
        strokeWidth="3"
      />
    </svg>
  );
}

export default function Dashboard() {
  const [data, setData] = useState({});
  const [failed, setFailed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const fetchable = CARDS.filter((card) => card.fetch);
    Promise.allSettled(fetchable.map((card) => card.fetch())).then((results) => {
      if (cancelled) return;
      const nextData = {};
      const nextFailed = [];
      results.forEach((result, index) => {
        const card = fetchable[index];
        if (result.status === 'fulfilled') {
          nextData[card.key] = asList(result.value);
        } else {
          nextData[card.key] = [];
          nextFailed.push(card.key);
        }
      });
      setData(nextData);
      setFailed(nextFailed);
      setLoading(false);
      const albums = nextData.albums || [];
      Promise.allSettled(albums.map((a) => getGalleryImages(a.albumId))).then((rs) => {
        if (cancelled) return;
        const total = rs.reduce((sum, r) => sum + (r.status === 'fulfilled' ? asList(r.value).length : 0), 0);
        setData((prev) => ({ ...prev, galleryImages: Array(total) }));
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const recentActivity = useMemo(() => buildRecentActivity(data), [data]);
  const upcomingEvents = useMemo(() => buildUpcomingEvents(data.events), [data.events]);

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <img className="dashboard-hero-lady" src="/login-our-lady.jpg" alt="" />
        <img className="dashboard-hero-church" src="/login-church.jpg" alt="" />
        <div className="dashboard-hero-shade" aria-hidden="true" />
        <div className="dashboard-hero-copy">
          <p className="dashboard-hero-eyebrow">Lourde Matha Church, Thalayanad</p>
          <h1>Church Activities Portal</h1>
          <p className="dashboard-hero-subtitle">
            Manage parish information, news, events, galleries and more.
          </p>
        </div>
        <HeroWave />
      </section>

      <section className="dashboard-content-section" aria-labelledby="website-content-heading">
        <h2 id="website-content-heading" className="dashboard-section-title">Website content</h2>
        <div className="stat-grid">
          {CARDS.map((card) => (
            <Link key={card.path} to={card.path} className="stat-card">
              <span className={`tile stat-tile ${card.tile}`}>
                <Icon name={card.icon} />
              </span>
              <span className="stat-card-copy">
                <strong>{card.label}</strong>
                <small>Open section ↗</small>
              </span>
              <span className="stat-count">
                {loading
                    ? '…'
                    : failed.includes(card.key)
                      ? '—'
                      : data[card.key]?.length ?? '—'}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="dashboard-panels">
        <section className="dashboard-panel" aria-labelledby="recent-activity-heading">
          <div className="dashboard-panel-head">
            <h2 id="recent-activity-heading">
              <span className="dashboard-heading-icon gold"><Icon name="clock" /></span>
              Recent Activity
            </h2>
          </div>

          {loading ? (
            <p className="dashboard-empty">Loading recent activity…</p>
          ) : recentActivity.length ? (
            <ol className="timeline activity-timeline">
              {recentActivity.map((activity) => (
                <li key={activity.id} className="timeline-item">
                  <span className={`timeline-dot ${activity.tone}`} aria-hidden="true" />
                  <span className={`tile activity-icon ${activity.tone}`}>
                    <Icon name={activity.icon} />
                  </span>
                  <span className="timeline-copy">
                    <strong>{activity.label}</strong>
                    <small>{formatActivityDate(activity.date)} · {activity.title}</small>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="dashboard-empty">No recent activity yet.</p>
          )}
        </section>

        <section className="dashboard-panel" aria-labelledby="upcoming-events-heading">
          <div className="dashboard-panel-head">
            <h2 id="upcoming-events-heading">
              <span className="dashboard-heading-icon gold"><Icon name="events" /></span>
              Upcoming Events
            </h2>
            <Link className="dashboard-view-all" to="/events">View All →</Link>
          </div>

          {loading ? (
            <p className="dashboard-empty">Loading upcoming events…</p>
          ) : upcomingEvents.length ? (
            <ol className="timeline events-timeline">
              {upcomingEvents.map(({ event, start }) => {
                const month = new Intl.DateTimeFormat(undefined, { month: 'short' })
                  .format(start)
                  .toUpperCase();
                const day = new Intl.DateTimeFormat(undefined, { day: '2-digit' }).format(start);
                const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(start);
                const time = new Intl.DateTimeFormat(undefined, {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                }).format(start).replace(/\b(am|pm)\b/i, (match) => match.toUpperCase());
                const venue = event.venue || event.location;
                return (
                  <li key={event.eventId ?? `${event.title}-${start.toISOString()}`} className="timeline-item event-timeline-item">
                    <span className="timeline-dot gold" aria-hidden="true" />
                    <span className="event-date-badge" aria-hidden="true">
                      <small>{month}</small>
                      <strong>{day}</strong>
                    </span>
                    <span className="timeline-copy">
                      <strong>{event.title}</strong>
                      <small className="event-meta">
                        <span><Icon name="clock" className="icon event-meta-icon" />{weekday}, {time}</span>
                        {venue ? (
                          <span><Icon name="location" className="icon event-meta-icon" />{venue}</span>
                        ) : null}
                      </small>
                    </span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="dashboard-empty">No upcoming events</p>
          )}
        </section>
      </div>
    </div>
  );
}
