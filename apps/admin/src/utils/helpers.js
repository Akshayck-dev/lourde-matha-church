import { API_BASE_URL } from '../api/client';

// GET endpoints return the entity list as JSON. Be defensive: accept a raw
// array or a { data: [...] } wrapper.
export function asList(response) {
  const data = response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

// Readable error message for API failures. The backend returns plain text on
// success and BadRequest/NotFound on failure; a network failure means the
// API host cannot be reached at all.
export function apiErrorMessage(err) {
  if (!err) return 'Something went wrong.';
  if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
    return 'Cannot reach the API. Check that the API is running and VITE_API_BASE_URL is correct.';
  }
  const data = err.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;
  if (err.response?.status) return `Request failed (HTTP ${err.response.status}).`;
  return err.message || 'Something went wrong.';
}

// ISO 8601 ("2026-12-25T00:00:00") -> datetime-local value ("2026-12-25T00:00").
export function isoToLocalInput(value) {
  if (!value) return '';
  return String(value).slice(0, 16);
}

// datetime-local value -> ISO 8601 ("2026-12-25T00:00" -> "2026-12-25T00:00:00").
export function localInputToIso(value) {
  if (!value) return null;
  return value.length === 16 ? `${value}:00` : value;
}

// ISO 8601 -> date input value ("2026-12-25").
export function isoToDateInput(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

// date input value -> ISO 8601 date ("2026-12-25"). Sent as-is; a bare date
// is valid ISO 8601.
export function dateInputToIso(value) {
  if (!value) return null;
  return value;
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime()) || d.getFullYear() < 2000) return '—';
  return d.toLocaleString();
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime()) || d.getFullYear() < 2000) return '—';
  return d.toLocaleDateString();
}

export function formatFileSize(bytes) {
  if (bytes == null) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// MediaAsset filePath is relative (e.g. /uploads/church/banner.jpg) — resolve
// it against the API host. Absolute URLs, blob: URLs and data: URLs pass
// through unchanged.
export function mediaUrl(filePath) {
  if (!filePath) return '';
  if (/^(https?:|blob:|data:)/i.test(filePath)) return filePath;
  const base = API_BASE_URL.replace(/\/$/, '');
  const path = filePath.startsWith('/') ? filePath : `/${filePath}`;
  return `${base}${path}`;
}

export function isImageFile(filePath, fileType) {
  if (fileType) return String(fileType).toLowerCase().startsWith('image/');
  return /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(filePath || '');
}
