import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getGalleryAlbums, getGalleryImages } from '../api/services';
import { DEMO_NOTE, isDemoMode } from '../api/demo';
import {
  asList, apiErrorMessage, formatDateTime, formatDate,
  isoToLocalInput, localInputToIso, isoToDateInput, dateInputToIso,
} from '../utils/helpers';
import ConfirmDialog from './ConfirmDialog';
import {
  Field, TextInput, TextArea, NumberInput, Checkbox,
  DateTimeInput, DateInput, DatalistInput, MediaField,
} from './FormFields';

function cellValue(item, col) {
  const v = item[col.key];
  if (col.type === 'date') return formatDateTime(v);
  if (col.type === 'bool') {
    return v ? <span className="badge badge-yes">Yes</span> : <span className="badge badge-no">No</span>;
  }
  if (v == null || v === '') return '—';
  return String(v);
}

// ---------------------------------------------------------------------------
// List page for a module (table + Add / Edit / Delete).
// ---------------------------------------------------------------------------
export function ModuleList({ module }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Consume the one-shot demo notice passed by the form after a save.
  useEffect(() => {
    if (location.state?.demoNotice) {
      setNotice(DEMO_NOTE);
      navigate(location.pathname, { replace: true, state: {} });
    }
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    module
      .list()
      .then((res) => setItems(asList(res)))
      .catch((err) => setError(apiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [module]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError('');
    try {
      await module.remove(deleting[module.idField]);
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
          <h1>{module.label}</h1>
          <p className="muted">{items.length} record{items.length === 1 ? '' : 's'}</p>
        </div>
        <div className="row gap-8">
          <button type="button" className="btn btn-secondary" onClick={load} disabled={loading}>
            Refresh
          </button>
          <Link className="btn btn-primary" to={`${module.path}/new`}>
            + Add {module.singular}
          </Link>
        </div>
      </div>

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
      ) : items.length === 0 ? (
        <div className="empty-state">
          <p>No {module.label.toLowerCase()} yet.</p>
          <Link className="btn btn-primary" to={`${module.path}/new`}>
            + Add {module.singular}
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                {module.columns.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item[module.idField]}>
                  <td>{item[module.idField]}</td>
                  {module.columns.map((col) => (
                    <td key={col.key}>{cellValue(item, col)}</td>
                  ))}
                  <td className="col-actions">
                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={() => navigate(`${module.path}/${item[module.idField]}/edit`)}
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
      )}

      {deleting ? (
        <ConfirmDialog
          title={`Delete ${module.singular.toLowerCase()}?`}
          message={`This will permanently delete "${deleting.title || deleting.memberName || deleting.albumName || deleting[module.idField]}" (ID ${deleting[module.idField]}). This cannot be undone.`}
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

// ---------------------------------------------------------------------------
// Add / Edit form for a module. PUT includes the record ID; POST omits it.
// ---------------------------------------------------------------------------
function defaultValue(field) {
  switch (field.type) {
    case 'checkbox':
      return false;
    case 'number':
      return '';
    case 'media':
    case 'album':
      return null;
    default:
      return '';
  }
}

function recordToValues(module, record) {
  const values = {};
  for (const field of module.fields) {
    const raw = record[field.name];
    if (field.type === 'datetime') values[field.name] = isoToLocalInput(raw);
    else if (field.type === 'date') values[field.name] = isoToDateInput(raw);
    else if (raw == null) values[field.name] = defaultValue(field);
    else values[field.name] = raw;
  }
  return values;
}

function buildPayload(module, values, record) {
  const payload = {};
  for (const field of module.fields) {
    const v = values[field.name];
    switch (field.type) {
      case 'datetime':
        payload[field.name] = localInputToIso(v);
        break;
      case 'date':
        payload[field.name] = dateInputToIso(v);
        break;
      case 'number':
        payload[field.name] = v === '' || v == null ? 0 : Number(v);
        break;
      case 'media':
      case 'album':
        payload[field.name] = v == null || v === '' ? null : Number(v);
        break;
      case 'url':
        payload[field.name] = v ? v : null;
        break;
      case 'checkbox':
        payload[field.name] = !!v;
        break;
      default:
        payload[field.name] = v ?? '';
    }
  }
  // Update: keep the loaded record (ID, createdDate, …) and overlay the form.
  // Create: send form fields only (no ID — the API generates it).
  return record ? { ...record, ...payload } : payload;
}

export function ModuleForm({ module, id, listArgs = [], defaultAlbumId = null }) {
  const navigate = useNavigate();
  const isEdit = id != null;
  const [values, setValues] = useState(() => {
    const initial = {};
    for (const field of module.fields) initial[field.name] = defaultValue(field);
    if (defaultAlbumId != null && module.key === 'galleryImages') {
      initial.albumId = defaultAlbumId;
    }
    return initial;
  });
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [albums, setAlbums] = useState([]);

  const needsAlbums = module.fields.some((f) => f.type === 'album');

  useEffect(() => {
    if (!needsAlbums) return;
    getGalleryAlbums()
      .then((res) => setAlbums(asList(res)))
      .catch(() => setAlbums([]));
  }, [needsAlbums]);

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    setLoadError('');
    // Gallery Images have no global list endpoint (list is null in the
    // module config) — they are fetched per album via getGalleryImages.
    const listFn = module.key === 'galleryImages' ? getGalleryImages : module.list;
    listFn(...listArgs)
      .then((res) => {
        const found = asList(res).find((r) => String(r[module.idField]) === String(id));
        if (!found) throw new Error(`${module.singular} #${id} was not found.`);
        setRecord(found);
        setValues(recordToValues(module, found));
      })
      .catch((err) => setLoadError(apiErrorMessage(err)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, id]);

  const set = (name) => (value) => setValues((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = buildPayload(module, values, record);
      if (isEdit) await module.update(payload);
      else await module.create(payload);
      // In demo mode the list shows a "changes are not saved" note. For
      // Gallery Images also pass the album back so the list opens on the
      // album the record belongs to (it otherwise defaults to the first
      // album and the change would not be visible).
      if (isDemoMode()) {
        const state = { demoNotice: true };
        if (module.key === 'galleryImages') {
          state.albumId = values.albumId ?? record?.albumId ?? null;
        }
        navigate(module.path, { state });
      } else {
        navigate(module.path);
      }
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading…</p>;
  if (loadError) {
    return (
      <div>
        <div className="alert alert-error">{loadError}</div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate(module.path)}>
          Back to {module.label}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>
            {isEdit ? 'Edit' : 'Add'} {module.singular}
          </h1>
          {isEdit ? <p className="muted">ID {id}</p> : null}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card form-card">
        {module.fields.map((field) => (
          <Field key={field.name} label={field.label} hint={field.hint} required={field.required}>
            {field.type === 'text' || field.type === 'email' || field.type === 'tel' || field.type === 'url' ? (
              <TextInput
                type={field.type}
                name={field.name}
                value={values[field.name]}
                onChange={set(field.name)}
                required={field.required}
                placeholder={field.placeholder}
              />
            ) : field.type === 'textarea' ? (
              <TextArea
                name={field.name}
                value={values[field.name]}
                onChange={set(field.name)}
                rows={field.rows || 4}
                required={field.required}
                placeholder={field.placeholder}
              />
            ) : field.type === 'datetime' ? (
              <DateTimeInput name={field.name} value={values[field.name]} onChange={set(field.name)} />
            ) : field.type === 'date' ? (
              <DateInput name={field.name} value={values[field.name]} onChange={set(field.name)} />
            ) : field.type === 'number' ? (
              <NumberInput name={field.name} value={values[field.name]} onChange={set(field.name)} />
            ) : field.type === 'checkbox' ? (
              <Checkbox checked={values[field.name]} onChange={set(field.name)} label={field.label} />
            ) : field.type === 'datalist' ? (
              <DatalistInput
                name={field.name}
                value={values[field.name]}
                onChange={set(field.name)}
                options={field.options || []}
                required={field.required}
                placeholder={field.placeholder}
              />
            ) : field.type === 'media' ? (
              <MediaField value={values[field.name]} onChange={set(field.name)} />
            ) : field.type === 'album' ? (
              <select
                className="input"
                value={values[field.name] ?? ''}
                onChange={(e) => set(field.name)(e.target.value === '' ? null : Number(e.target.value))}
                required={field.required}
              >
                <option value="">Select an album…</option>
                {albums.map((a) => (
                  <option key={a.albumId} value={a.albumId}>
                    {a.albumName} (ID {a.albumId})
                  </option>
                ))}
              </select>
            ) : null}
          </Field>
        ))}

        {error ? <div className="alert alert-error">{error}</div> : null}

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate(module.path)} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : `Add ${module.singular}`}
          </button>
        </div>
      </form>
    </div>
  );
}
