import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MODULES } from '../config/modules';
import { getGalleryAlbums, getGalleryImages, deleteGalleryImage } from '../api/services';
import { DEMO_NOTE, isDemoMode } from '../api/demo';
import { asList, apiErrorMessage, formatDateTime } from '../utils/helpers';
import ConfirmDialog from '../components/ConfirmDialog';

const module = MODULES.galleryImages;

// Gallery images have no global list endpoint — they are listed per album.
export default function GalleryImagesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [albums, setAlbums] = useState([]);
  const [albumId, setAlbumId] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [albumsError, setAlbumsError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    getGalleryAlbums()
      .then((res) => {
        const list = asList(res);
        setAlbums(list);
        if (list.length > 0) {
          // After an add/edit save, ModuleForm passes the record's album
          // back in the navigation state — open on that album so the
          // change is visible instead of defaulting to the first album.
          const wanted = location.state?.albumId;
          const match =
            wanted != null ? list.find((a) => String(a.albumId) === String(wanted)) : null;
          setAlbumId(String(match ? match.albumId : list[0].albumId));
        }
        // Consume the one-shot demo notice passed by the form after a save.
        if (location.state?.demoNotice) setNotice(DEMO_NOTE);
        if (location.state && (location.state.demoNotice || location.state.albumId != null)) {
          navigate(location.pathname, { replace: true, state: {} });
        }
      })
      .catch((err) => setAlbumsError(apiErrorMessage(err)));
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(() => {
    if (!albumId) return;
    setLoading(true);
    setError('');
    getGalleryImages(albumId)
      .then((res) => setItems(asList(res)))
      .catch((err) => setError(apiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [albumId]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError('');
    try {
      await deleteGalleryImage(deleting.galleryImageId);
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
          <h1>Gallery Images</h1>
          <p className="muted">
            {albumId ? `${items.length} image${items.length === 1 ? '' : 's'} in this album` : 'Pick an album to see its images.'}
          </p>
        </div>
        <Link className="btn btn-primary" to={`/gallery-images/new${albumId ? `?album=${albumId}` : ''}`}>
          + Add Gallery Image
        </Link>
      </div>

      {albumsError ? (
        <div className="alert alert-error">{albumsError}</div>
      ) : (
        <div className="field field-inline">
          <label className="field-label" htmlFor="album-select">Album</label>
          <select
            id="album-select"
            className="input"
            value={albumId}
            onChange={(e) => setAlbumId(e.target.value)}
          >
            {albums.length === 0 ? <option value="">No albums found</option> : null}
            {albums.map((a) => (
              <option key={a.albumId} value={a.albumId}>
                {a.albumName} (ID {a.albumId})
              </option>
            ))}
          </select>
        </div>
      )}

      {error ? (
        <div className="alert alert-error">
          {error} <button type="button" className="btn btn-ghost" onClick={load}>Retry</button>
        </div>
      ) : null}

      {notice ? (
        <div className="alert alert-info">
          {notice}
          <button type="button" className="btn btn-ghost" onClick={() => setNotice('')} aria-label="Dismiss">
            ✕
          </button>
        </div>
      ) : null}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : albumId && items.length === 0 ? (
        <div className="empty-state">
          <p>No images in this album yet.</p>
          <Link className="btn btn-primary" to={`/gallery-images/new?album=${albumId}`}>
            + Add Gallery Image
          </Link>
        </div>
      ) : albumId ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Media ID</th>
                <th>Active</th>
                <th>Order</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.galleryImageId}>
                  <td>{item.galleryImageId}</td>
                  <td>{item.title || '—'}</td>
                  <td>{item.mediaId}</td>
                  <td>
                    {item.isActive ? <span className="badge badge-yes">Yes</span> : <span className="badge badge-no">No</span>}
                  </td>
                  <td>{item.displayOrder}</td>
                  <td className="col-actions">
                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={() => navigate(`/gallery-images/${item.galleryImageId}/edit?album=${albumId}`)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-small btn-danger-outline"
                      onClick={() => setDeleting(item)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete gallery image?"
          message={`This will permanently delete "${deleting.title || deleting.galleryImageId}" (ID ${deleting.galleryImageId}). This cannot be undone.`}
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
