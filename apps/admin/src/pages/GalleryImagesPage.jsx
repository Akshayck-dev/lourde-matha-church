import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MODULES } from '../config/modules';
import { getGalleryAlbums, getGalleryImages, deleteGalleryImage } from '../api/services';
import { asList, apiErrorMessage } from '../utils/helpers';
import ConfirmDialog from '../components/ConfirmDialog';
import { ModuleFormModal } from '../components/Crud';
import Icon from '../components/Icon';
import { notify } from '../components/toastBus';

const module = MODULES.galleryImages;

// Gallery images have no global list endpoint — they are listed per album.
// Add and Edit open as modals over the list — no route change.
//
// States are kept separate and exclusive: loading, error (with Retry),
// empty, and the loaded table. The live API currently returns 500 for
// GetGalleryImages, so the error state is the one users see until the
// backend fixes it.
export default function GalleryImagesPage() {
  const [albums, setAlbums] = useState([]);
  const [albumId, setAlbumId] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [albumsError, setAlbumsError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  // null | { mode: 'add' } | { mode: 'edit', id }
  const [formModal, setFormModal] = useState(null);

  useEffect(() => {
    getGalleryAlbums()
      .then((res) => {
        const list = asList(res);
        setAlbums(list);
        if (list.length > 0) {
          setAlbumId(String(list[0].albumId));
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
      notify('Deleted.');
      load();
    } catch (err) {
      setDeleteError(apiErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  // After a successful save the modal closes and the list refreshes in
  // place, staying on the album the record belongs to.
  const handleSaved = (savedAlbumId) => {
    setFormModal(null);
    notify('Saved.');
    if (savedAlbumId != null && String(savedAlbumId) !== albumId) {
      setAlbumId(String(savedAlbumId)); // load() runs via the albumId effect
    } else {
      load();
    }
  };

  return (
    <div>
      <div className="head">
        <div>
          <h1>Gallery Images</h1>
          <p>
            {loading ? 'Loading…' : albumId && !error
              ? `${items.length} image${items.length === 1 ? '' : 's'} in this album`
              : 'Manage photos by album.'}
          </p>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={load} disabled={loading || !albumId}>
            <Icon name="retry" /> Refresh
          </button>
          <button type="button" className="btn primary" onClick={() => setFormModal({ mode: 'add' })}>
            + Add Gallery Image
          </button>
        </div>
      </div>

      {albumsError ? (
        <div className="alert alert-error">{albumsError}</div>
      ) : (
        <div className="panel albumbar">
          <label htmlFor="album-select">Album</label>
          <select
            id="album-select"
            value={albumId}
            onChange={(e) => setAlbumId(e.target.value)}
            disabled={albums.length === 0}
          >
            {albums.length === 0 ? (
              <option value="">No albums available</option>
            ) : (
              albums.map((a) => (
                <option key={a.albumId} value={a.albumId}>
                  {a.albumName} (ID {a.albumId})
                </option>
              ))
            )}
          </select>
        </div>
      )}

      {loading ? (
        <section className="panel state-panel">
          <div className="spinner" aria-hidden="true" />
          <h2>Loading gallery images…</h2>
        </section>
      ) : error ? (
        <section className="panel state-panel">
          <span className="tile purple">
            <Icon name="images" />
          </span>
          <h2>Couldn’t load gallery images</h2>
          <p>{error}</p>
          <button type="button" className="btn primary" onClick={load}>
            <Icon name="retry" /> Retry
          </button>
        </section>
      ) : !albumId ? (
        <section className="panel state-panel">
          <h2>Create an album first</h2>
          <p>Gallery images are organized by album.</p>
          <Link className="btn" to="/albums">
            Open Gallery Albums
          </Link>
        </section>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <p>No images in this album.</p>
          <button type="button" className="btn primary" onClick={() => setFormModal({ mode: 'add' })}>
            + Add Gallery Image
          </button>
        </div>
      ) : (
        <section className="panel">
          <div className="tablewrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Title</th>
                  <th scope="col">Media ID</th>
                  <th scope="col">Active</th>
                  <th scope="col">Order</th>
                  <th scope="col" className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.galleryImageId}>
                    <td data-label="ID">{item.galleryImageId}</td>
                    <td data-label="Title">
                      <div className="identity">
                        <span className="tile purple">
                          <Icon name="images" />
                        </span>
                        {item.title || '—'}
                      </div>
                    </td>
                    <td data-label="Media ID">{item.mediaId}</td>
                    <td data-label="Active">
                      <span className={`badge${item.isActive ? '' : ' off'}`}>
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td data-label="Order">{item.displayOrder}</td>
                    <td className="col-actions" data-label="Actions">
                      <div className="actions">
                        <button
                          type="button"
                          className="btn rowbtn"
                          onClick={() => setFormModal({ mode: 'edit', id: item.galleryImageId })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn rowbtn danger"
                          onClick={() => setDeleting(item)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {formModal ? (
        <ModuleFormModal
          key={formModal.mode === 'edit' ? `edit-${formModal.id}` : 'add'}
          module={module}
          id={formModal.mode === 'edit' ? formModal.id : null}
          listArgs={albumId ? [Number(albumId)] : []}
          defaultAlbumId={albumId ? Number(albumId) : null}
          onClose={() => setFormModal(null)}
          onSaved={handleSaved}
        />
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
          error={deleteError}
        />
      ) : null}
    </div>
  );
}
