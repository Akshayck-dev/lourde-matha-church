// Inline SVG icons (stroke style) matching the redesign reference.
// Keys: dashboard, news, events, notifications, sliders, albums, images,
// administration, media, retry, menu, close.
const PATHS = {
  dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  news: 'M5 3h14v18H5zM8 7h8M8 11h8M8 15h5',
  events: 'M4 6h16v15H4zM8 3v6M16 3v6M4 11h16',
  notifications: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
  sliders: 'M3 5h18v13H3zM7 21h10',
  albums: 'M3 7h7l2 2h9v11H3zM4 5h7',
  images: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 5M15 8h2',
  administration: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M20 21v-2a4 4 0 0 0-2-3.5M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17 3.5a4 4 0 0 1 0 7',
  media: 'M4 4h16v16H4zM10 8l6 4-6 4z',
  retry: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
};

export default function Icon({ name, className = 'icon' }) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
