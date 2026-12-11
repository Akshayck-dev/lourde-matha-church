import { useCallback, useEffect, useState } from 'react';
import { getMediaAssets, uploadMedia, deleteMediaAsset } from '../api/services';
import { DEMO_NOTE, isDemoMode } from '../api/demo';
import {
  asList, apiErrorMessage, mediaUrl, isImageFile, formatFileSize, formatDate,
} from '../utils/helpers';
import ConfirmDialog from '../components/ConfirmDialog';

export default function MediaLibrary() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [file, setFile] = useState(null);
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadOk, setUploadOk] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [notice, setNotice] = useState('');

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

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setUploadError('');
    setUploadOk('');
    try {
      const res = await uploadMedia(file, altText);
      const data = res.data?.data || res.data;
      setUploadOk(
        `Uploaded: ${data?.fileName || file.name} (Media ID ${data?.mediaId ?? '?'})${
          isDemoMode() ? ` — ${DEMO_NOTE}.` : ''
        }`
      );
      setFile(null);
      setAltText('');
      e.target.reset();
      load();
    } catch (err) {
      setUploadError(
        `${apiErrorMessage(err)} UploadMedia is a proposed backend endpoint and may not be implemented yet.`
      );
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
      if (isDemoMode()) setNotice(DEMO_NOTE);
      load();
    } catch (err) {
      setDeleteError(apiErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Media Library</h1>
          <p className="muted">{items.length} asset{items.length === 1 ? '' : 's'}</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      <form onSubmit={handleUpload} className="card form-card">
        <h2 className="card-title">Upload new media</h2>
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
        {uploadOk ? <div className="alert alert-success">{uploadOk}</div> : null}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={uploading || !file}>
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </div>
        <p className="muted small">
          {isDemoMode() ? (
            <>Demo mode: the file is kept in memory for this session only — nothing is uploaded.</>
          ) : (
            <>
              Upload uses POST /UploadMedia (multipart/form-data). It is a proposed endpoint —
              if the backend has not implemented it yet, the upload will fail with the API
              error shown above.
            </>
          )}
        </p>
      </form>

      {notice ? (
        <div className="alert alert-info mt-16">
          {notice}
          <button type="button" className="btn btn-ghost" onClick={() => setNotice('')} aria-label="Dismiss">
            ✕
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="alert alert-error mt-16">
          {error} <button type="button" className="btn btn-ghost" onClick={load}>Retry</button>
        </div>
      ) : loading ? (
        <p className="muted mt-16">Loading…</p>
      ) : items.length === 0 ? (
        <div className="empty-state mt-16">
          <p>No media assets yet. Upload a file above.</p>
        </div>
      ) : (
        <div className="media-grid mt-16">
          {items.map((m) => (
            <div key={m.mediaId} className="card media-card">
              {isImageFile(m.filePath, m.fileType) ? (
                <img
                  src={mediaUrl(m.filePath)}
                  alt={m.altText || m.fileName}
                  className="media-card-thumb"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="media-card-thumb media-card-thumb-file">📄</div>
              )}
              <div className="media-card-body">
                <div className="media-card-name" title={m.fileName}>{m.fileName}</div>
                <div className="muted small">
                  {m.fileType || '—'} · {formatFileSize(m.fileSize)}
                </div>
                <div className="muted small">ID {m.mediaId} · {formatDate(m.createdDate)}</div>
                <div className="muted small">Alt: {m.altText || '—'}</div>
                <div className="row gap-8 mt-8">
                  <button
                    type="button"
                    className="btn btn-small btn-danger-outline"
                    onClick={() => setDeleting(m)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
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
