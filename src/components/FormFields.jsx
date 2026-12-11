import { useEffect, useState } from 'react';
import { getMediaAssets, uploadMedia } from '../api/services';
import { asList, apiErrorMessage, mediaUrl, isImageFile } from '../utils/helpers';
import Modal from './Modal';

// Shared field inputs for module forms.
export function Field({ label, hint, required, children }) {
  return (
    <div className="field">
      <label className="field-label">
        {label}
        {required ? <span className="required"> *</span> : null}
      </label>
      {children}
      {hint ? <div className="field-hint">{hint}</div> : null}
    </div>
  );
}

export function TextInput({ value, onChange, ...rest }) {
  return (
    <input
      type="text"
      className="input"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  );
}

export function TextArea({ value, onChange, rows = 4, ...rest }) {
  return (
    <textarea
      className="input"
      rows={rows}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  );
}

export function NumberInput({ value, onChange, ...rest }) {
  return (
    <input
      type="number"
      className="input input-number"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
      {...rest}
    />
  );
}

export function Checkbox({ checked, onChange, label }) {
  return (
    <label className="checkbox-row">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function DateTimeInput({ value, onChange, ...rest }) {
  return (
    <input
      type="datetime-local"
      className="input"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  );
}

export function DateInput({ value, onChange, ...rest }) {
  return (
    <input
      type="date"
      className="input"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  );
}

export function DatalistInput({ value, onChange, options, ...rest }) {
  const listId = `datalist-${rest.name || 'field'}`;
  return (
    <>
      <input
        type="text"
        className="input"
        list={listId}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
      <datalist id={listId}>
        {options.map((opt) => (
          <option key={opt} value={opt} />
        ))}
      </datalist>
    </>
  );
}

// Image field: shows the selected media (thumbnail + file name) and opens the
// MediaPicker to choose or upload one.
export function MediaField({ value, onChange, label }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [media, setMedia] = useState(null);
  const [loadError, setLoadError] = useState('');
  // Media id whose thumbnail failed to load (file missing on the server).
  // Compared against the current value, so a new selection gets a fresh
  // thumbnail attempt without an effect.
  const [failedThumbId, setFailedThumbId] = useState(null);

  useEffect(() => {
    if (!value) {
      setMedia(null);
      return;
    }
    let cancelled = false;
    getMediaAssets()
      .then((res) => {
        if (cancelled) return;
        const found = asList(res).find((m) => m.mediaId === value);
        setMedia(found || null);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Could not load media details.');
      });
    return () => {
      cancelled = true;
    };
  }, [value]);

  // One compact row: thumbnail (or placeholder) + file name + actions.
  // The picker opens as a nested modal over the form; closing it returns
  // to this form with its values intact (the form state lives in the
  // parent and is untouched by the picker).
  return (
    <div>
      <div className="media-field-box">
        {media && isImageFile(media.filePath, media.fileType) && failedThumbId !== value ? (
          <img
            src={mediaUrl(media.filePath)}
            alt={media.altText || media.fileName}
            className="media-field-thumb"
            onError={() => setFailedThumbId(value)}
          />
        ) : (
          <span className="media-field-placeholder" aria-hidden="true">
            🖼️
          </span>
        )}
        <div className="media-field-info">
          {value ? (
            <>
              <div className="media-field-name">{media ? media.fileName : `Media #${value}`}</div>
              <div className="muted small">Media ID: {value}</div>
              {loadError ? <div className="muted small">{loadError}</div> : null}
            </>
          ) : (
            <div className="muted">No image selected.</div>
          )}
        </div>
        <div className="media-field-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setPickerOpen(true)}>
            {value ? 'Replace…' : 'Choose image…'}
          </button>
          {value ? (
            <button type="button" className="btn btn-ghost" onClick={() => onChange(null)}>
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {pickerOpen ? (
        <MediaPicker
          value={value}
          onSelect={(id) => {
            onChange(id);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      ) : null}
    </div>
  );
}

// Thumbnail for one picker item. A failed image (file missing on the
// server) shows a placeholder tile at the same 84px height instead of
// hiding the <img> — hiding it collapsed the card and left uneven grid
// rows of blank boxes. Non-image files show the document icon.
function PickerThumb({ media }) {
  const [failed, setFailed] = useState(false);
  if (!isImageFile(media.filePath, media.fileType)) {
    return (
      <span className="picker-file-icon" aria-hidden="true">
        📄
      </span>
    );
  }
  if (failed) {
    return (
      <span className="picker-file-icon" aria-hidden="true">
        🖼️
      </span>
    );
  }
  return (
    <img
      src={mediaUrl(media.filePath)}
      alt={media.altText || media.fileName}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

// Reusable media picker modal: pick an existing asset, or upload a new one.
export function MediaPicker({ value, onSelect, onClose }) {
  const [tab, setTab] = useState('choose');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [file, setFile] = useState(null);
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    getMediaAssets()
      .then((res) => setItems(asList(res)))
      .catch((err) => setError(apiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = items.filter((m) =>
    (m.fileName || '').toLowerCase().includes(search.toLowerCase()) ||
    (m.altText || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleUpload = async (e) => {
    e.preventDefault();
    // The submit event bubbles through the React tree even though this
    // modal is portalled — without this, the outer edit form submits too
    // (saving with the old image and navigating away from the form).
    e.stopPropagation();
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const res = await uploadMedia(file, altText);
      // UploadMedia response (verified live): { success, message, data: { mediaId } }
      const data = res.data?.data || res.data;
      const mediaId = data?.mediaId;
      if (!mediaId) {
        throw new Error('Upload finished but the API did not return a mediaId.');
      }
      load();
      onSelect(mediaId);
    } catch (err) {
      setUploadError(apiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  // Rendered in a portal at document.body (via Modal): the picker is opened
  // from inside edit forms, and a <form> nested inside another <form> is
  // invalid HTML — the browser then submits the upload natively (full
  // page reload, upload never runs) instead of calling onSubmit. The
  // portal also keeps Enter in the search box from submitting the
  // outer edit form. Sharing the Modal component also gives the picker
  // the same ESC / backdrop / focus behaviour, with ESC closing the
  // topmost modal first (the picker, not the form behind it).
  //
  // The footer stays pinned below the scrolling body. On the Upload tab
  // the submit button lives in the footer and targets the upload form by
  // id; on the Choose tab the footer is just Cancel (an item click
  // selects it). Closing the picker returns to the form behind it with
  // its values intact.
  const footer =
    tab === 'upload' ? (
      <>
        <button type="button" className="btn" onClick={onClose} disabled={uploading}>
          Cancel
        </button>
        <button
          type="submit"
          className="btn primary"
          form="media-picker-upload"
          disabled={uploading || !file}
        >
          {uploading ? 'Uploading…' : 'Upload & Select'}
        </button>
      </>
    ) : (
      <button type="button" className="btn" onClick={onClose}>
        Cancel
      </button>
    );

  return (
    <Modal title="Choose image" onClose={onClose} size="picker" busy={uploading} footer={footer}>
        <div className="picker-tools">
          <div className="tabs">
            <button type="button" className={`tab${tab === 'choose' ? ' active' : ''}`} onClick={() => setTab('choose')}>
              Media Library
            </button>
            <button type="button" className={`tab${tab === 'upload' ? ' active' : ''}`} onClick={() => setTab('upload')}>
              Upload New
            </button>
          </div>
          {tab === 'choose' ? (
            <input
              type="search"
              className="input mt-12"
              placeholder="Search by file name or alt text…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          ) : null}
        </div>
        {tab === 'choose' ? (
          <>
            {loading ? (
              <p className="muted mt-12">Loading media…</p>
            ) : error ? (
              <div className="alert alert-error mt-12">{error}</div>
            ) : filtered.length === 0 ? (
              <p className="muted mt-12">
                No media found. Upload a new file from the Upload tab, or add one in the Media Library.
              </p>
            ) : (
              <div className="picker-grid mt-12">
                {filtered.map((m) => (
                  <button
                    type="button"
                    key={m.mediaId}
                    className={`picker-item${m.mediaId === value ? ' selected' : ''}`}
                    onClick={() => onSelect(m.mediaId)}
                  >
                    <PickerThumb media={m} />
                    <span className="picker-item-name">{m.fileName}</span>
                    <span className="muted small">ID {m.mediaId}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <form id="media-picker-upload" onSubmit={handleUpload} className="mt-12">
            <div className="field">
              <label className="field-label">File <span className="required">*</span></label>
              <input
                type="file"
                className="input"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                required
              />
            </div>
            <div className="field">
              <label className="field-label">Alt Text</label>
              <input
                type="text"
                className="input"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe the image"
              />
            </div>
            {uploadError ? <div className="alert alert-error">{uploadError}</div> : null}
          </form>
        )}
    </Modal>
  );
}
