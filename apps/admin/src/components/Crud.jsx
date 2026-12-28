import { useCallback, useEffect, useId, useState } from 'react';
import { getGalleryAlbums, getGalleryImages } from '../api/services';
import {
  asList, apiErrorMessage, formatDateTime,
  isoToLocalInput, localInputToIso, isoToDateInput, dateInputToIso,
} from '../utils/helpers';
import ConfirmDialog from './ConfirmDialog';
import Modal from './Modal';
import Icon from './Icon';
import { notify } from './toastBus';
import {
  Field, TextInput, TextArea, NumberInput, Checkbox,
  DateTimeInput, DateInput, DatalistInput, MediaField,
} from './FormFields';

function cellValue(item, col) {
  const v = item[col.key];
  if (col.type === 'date') return formatDateTime(v);
  if (col.type === 'bool') {
    // Status columns read Published/Draft or Active/Inactive; flag columns
    // (Featured, Important) read Yes/No — same pill style either way.
    let on = 'Yes';
    let off = 'No';
    if (col.key === 'isPublished') {
      on = 'Published';
      off = 'Draft';
    } else if (col.key === 'isActive') {
      on = 'Active';
      off = 'Inactive';
    }
    return <span className={`badge${v ? '' : ' off'}`}>{v ? on : off}</span>;
  }
  if (v == null || v === '') return '—';
  return String(v);
}

// Display name used for search and delete confirmations: title (news,
// events, notifications, sliders), albumName (albums) or memberName
// (administration).
function displayName(item) {
  return item.title || item.albumName || item.memberName || '';
}

// ---------------------------------------------------------------------------
// List page for a module (table + Add / Edit / Delete). Add and Edit open
// as modals over the list — no route change, no page navigation.
// ---------------------------------------------------------------------------
export function ModuleList({ module }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  // null | { mode: 'add' } | { mode: 'edit', id }
  const [formModal, setFormModal] = useState(null);

  // Client-side search by display name.
  const filtered = items.filter((item) =>
    displayName(item).toLowerCase().includes(search.toLowerCase())
  );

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
    setItems([]);
    load();
  }, [load]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError('');
    try {
      await module.remove(deleting[module.idField]);
      setDeleting(null);
      notify('Deleted.');
      load();
    } catch (err) {
      setDeleteError(apiErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  // After a successful save the modal closes and the list refreshes in place.
  const handleSaved = () => {
    setFormModal(null);
    notify('Saved.');
    load();
  };

  return (
    <div>
      <div className="head">
        <div>
          <h1>{module.label}</h1>
          <p>{loading ? 'Loading…' : `${items.length} ${items.length === 1 ? module.singular.toLowerCase() : module.plural}`}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={load} disabled={loading}>
            <Icon name="retry" /> Refresh
          </button>
          <button type="button" className="btn primary" onClick={() => setFormModal({ mode: 'add' })}>
            + Add {module.singular}
          </button>
        </div>
      </div>

      {error ? (
        <div className="alert alert-error">
          {error} <button type="button" className="btn btn-ghost" onClick={load}>Retry</button>
        </div>
      ) : null}

      {loading ? (
        <div className="panel state-panel">
          <div className="spinner" aria-hidden="true" />
          <p>Loading {module.plural}…</p>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <p>No {module.plural} yet.</p>
          <button type="button" className="btn primary" onClick={() => setFormModal({ mode: 'add' })}>
            + Add {module.singular}
          </button>
        </div>
      ) : (
        <section className="panel">
          <div className="toolbar">
            <input
              type="search"
              aria-label={`Search ${module.plural}`}
              placeholder={`Search ${module.plural}…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <small id="results">{filtered.length} of {items.length} shown</small>
          </div>
          <div className="tablewrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  {module.columns.map((col) => (
                    <th scope="col" key={col.key}>{col.label}</th>
                  ))}
                  <th scope="col" className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={module.columns.length + 2}>No matching records.</td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item[module.idField]}>
                      <td data-label="ID">{item[module.idField]}</td>
                      {module.columns.map((col, ci) => (
                        <td
                          key={col.key}
                          data-label={col.key === 'publishedDate' ? 'Published Date' : col.label}
                        >
                          {ci === 0 ? (
                            <div className="identity">
                              <span className={`tile${module.tile ? ` ${module.tile}` : ''}`}>
                                <Icon name={module.key} />
                              </span>
                              {cellValue(item, col)}
                            </div>
                          ) : (
                            cellValue(item, col)
                          )}
                        </td>
                      ))}
                      <td className="col-actions" data-label="Actions">
                        <div className="actions">
                          <button
                            type="button"
                            className="btn rowbtn"
                            onClick={() => setFormModal({ mode: 'edit', id: item[module.idField] })}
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
                  ))
                )}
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
          onClose={() => setFormModal(null)}
          onSaved={handleSaved}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title={`Delete ${module.singular.toLowerCase()}?`}
          message={`This will permanently delete "${displayName(deleting) || deleting[module.idField]}" (ID ${deleting[module.idField]}). This cannot be undone.`}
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

// ---------------------------------------------------------------------------
// Add / Edit form for a module, rendered as a modal over the list.
// PUT includes the record ID; POST omits it. The component is mounted fresh
// on every open (keyed by the caller), so Add is always empty and Edit
// always shows the record's current values — no stale data.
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

// Group related short fields into one row (side by side on desktop,
// stacked on mobile): date/datetime pairs, and runs of number/checkbox
// controls (display order + flags). All other fields stay full width.
// Field order, names, and values are unchanged — this is layout only.
function fieldRows(fields) {
  const rows = [];
  let i = 0;
  while (i < fields.length) {
    const f = fields[i];
    if (f.type === 'date' || f.type === 'datetime') {
      const pair = [f];
      if (i + 1 < fields.length && (fields[i + 1].type === 'date' || fields[i + 1].type === 'datetime')) {
        pair.push(fields[i + 1]);
        i += 2;
      } else {
        i += 1;
      }
      rows.push(pair);
      continue;
    }
    if (f.type === 'number' || f.type === 'checkbox') {
      const group = [f];
      i += 1;
      while (i < fields.length && (fields[i].type === 'number' || fields[i].type === 'checkbox')) {
        group.push(fields[i]);
        i += 1;
      }
      rows.push(group);
      continue;
    }
    rows.push([f]);
    i += 1;
  }
  return rows;
}

export function ModuleFormModal({ module, id, listArgs = [], defaultAlbumId = null, onClose, onSaved }) {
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
      // The caller closes the modal and refreshes its list in place. For
      // Gallery Images the saved album is passed back so the list can stay
      // on the album the record belongs to.
      onSaved(module.key === 'galleryImages' ? (values.albumId ?? record?.albumId ?? null) : undefined);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const title = `${isEdit ? 'Edit' : 'Add'} ${module.singular}`;
  const formId = useId();

  // One field renderer per field type. A checkbox carries its own label,
  // so it renders without the Field wrapper (which would repeat the label
  // above it).
  const renderField = (field) => {
    if (field.type === 'checkbox') {
      return (
        <Checkbox
          key={field.name}
          checked={values[field.name]}
          onChange={set(field.name)}
          label={field.label}
        />
      );
    }
    return (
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
            name={field.name}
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
    );
  };

  // The footer stays pinned below the scrolling body. The submit button
  // lives in the footer and targets the form by id, so it still submits
  // the form (and Enter in a field still submits too).
  const footer = loading ? null : loadError ? (
    <button type="button" className="btn" onClick={onClose}>
      Close
    </button>
  ) : (
    <>
      <button type="button" className="btn" onClick={onClose} disabled={saving}>
        Cancel
      </button>
      <button type="submit" className="btn primary" form={formId} disabled={saving}>
        {saving ? 'Saving…' : isEdit ? 'Save changes' : `Add ${module.singular}`}
      </button>
    </>
  );

  return (
    <Modal
      title={title}
      subtitle={isEdit ? `ID ${id}` : null}
      onClose={onClose}
      busy={saving}
      footer={footer}
    >
      {loading ? (
        <p className="muted">Loading…</p>
      ) : loadError ? (
        <div className="alert alert-error">{loadError}</div>
      ) : (
        <form id={formId} onSubmit={handleSubmit}>
          {fieldRows(module.fields).map((row, ri) =>
            row.length === 1 ? (
              renderField(row[0])
            ) : (
              <div key={ri} className={`field-row field-row-${row.length}`}>
                {row.map((field) => renderField(field))}
              </div>
            )
          )}

          {error ? <div className="alert alert-error">{error}</div> : null}
        </form>
      )}
    </Modal>
  );
}
