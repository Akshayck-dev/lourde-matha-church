import { useCallback, useEffect, useState } from 'react';
import { getMediaAssets, uploadMedia, deleteMediaAsset } from '../api/services';
import {
  asList, apiErrorMessage, mediaUrl, isImageFile, formatFileSize, formatDate,
} from '../utils/helpers';
import ConfirmDialog from '../components/ConfirmDialog';
import Icon from '../components/Icon';
import { notify } from '../components/toastBus';

export default function MediaLibrary() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [file, setFile] = useState(null);
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getMediaAssets()
      .then((res) => setItems(asList(res)))
      .catch((err) => setError(apiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Client-side search by file name or alt text.
  const filtered = items.filter(
    (m) =>
      (m.fileName || '').toLowerCase().includes(search.toLowerCase()) ||
      (m.altText || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const res = await uploadMedia(file, altText);
      // UploadMedia returns { success, message, data: { mediaId, ... } } —
      // show the ACTUAL server message, not a generic one.
      const data = res.data?.data || res.data;
      const serverMessage = res.data?.message || 'File uploaded successfully';
      notify(`${serverMessage}: ${data?.fileName || file.name} (Media ID ${data?.mediaId ?? '?'})`);
      setFile(null);
      setAltText('');
      e.target.reset();
      load();
    } catch (err) {
      const message = apiErrorMessage(err);
      setUploadError(message);
      notify(message);
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError('');
    try {
      // Existing route: deletes the media record only (not the physical file).
      await deleteMediaAsset(deleting.mediaId);
      setDeleting(null);
      notify('Deleted.');
      load();
    } catch (err) {
      setDeleteError(apiErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <div className="head">
        <div>
          <h1>Media Library</h1>
          <p>{items.length} asset{items.length === 1 ? '' : 's'}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={load} disabled={loading}>
            <Icon name="retry" /> Refresh
          </button>
        </div>
      </div>

      <form onSubmit={handleUpload} className="panel form-panel">
        <h2>Upload new media</h2>
        <div className="field">
          <label className="field-label" htmlFor="media-file">File <span className="required">*</span></label>
          <input
            id="media-file"
            type="file"
            className="input"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="media-alt">Alt Text</label>
          <input
            id="media-alt"
            type="text"
            className="input"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Describe the image"
          />
        </div>
        {uploadError ? <div className="alert alert-error">{uploadError}</div> : null}
        <div className="form-actions">
          <button type="submit" className="btn primary" disabled={uploading || !file}>
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </div>
        <p className="muted small">
          Upload uses POST /UploadMedia (multipart/form-data).
        </p>
      </form>

      {error ? (
        <div className="alert alert-error mt-16">
          {error} <button type="button" className="btn btn-ghost" onClick={load}>Retry</button>
        </div>
      ) : loading ? (
        <div className="panel state-panel mt-16">
          <div className="spinner" aria-hidden="true" />
          <p>Loading media…</p>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state mt-16">
          <p>No media assets yet. Upload a file above.</p>
        </div>
      ) : (
        <>
          <section className="panel mt-16">
            <div className="toolbar">
              <input
                type="search"
                aria-label="Search media"
                placeholder="Search media…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <small id="results">{filtered.length} of {items.length} shown</small>
            </div>
          </section>
          {filtered.length === 0 ? (
            <div className="empty-state mt-16">
              <p>No matching assets.</p>
            </div>
          ) : (
            <div className="grid media-grid">
              {filtered.map((m) => (
                <article key={m.mediaId} className="card asset">
                  {isImageFile(m.filePath, m.fileType) ? (
                    <img
                      src={mediaUrl(m.filePath)}
                      alt={m.altText || m.fileName}
                      className="asset-photo"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="tile media">
                      <Icon name="media" />
                    </span>
                  )}
                  <strong>{m.fileName}</strong>
                  <small>{m.fileType || '—'} · {formatFileSize(m.fileSize)}</small>
                  <small>ID {m.mediaId} · {m.createdDate ? formatDate(m.createdDate) : 'Date unavailable'}</small>
                  <p>{m.altText ? `Alt text · ${m.altText}` : 'No alt text'}</p>
                  <button
                    type="button"
                    className="btn rowbtn danger"
                    onClick={() => setDeleting(m)}
                  >
                    Delete
                  </button>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {deleting ? (
        <ConfirmDialog
          title="Delete media asset?"
          message={`This deletes the record for "${deleting.fileName}" (ID ${deleting.mediaId}). Note: DeleteMediaAsset removes the database record only — the physical file may remain on the server.`}
          onConfirm={confirmDelete}
          onCancel={() => {
            setDeleting(null);
            setDeleteError('');
          }}
          busy={deleteBusy}
        />
      ) : null}
      {deleteError ? <div className="alert alert-error mt-12">{deleteError}</div> : null}
    </div>
  );
}
