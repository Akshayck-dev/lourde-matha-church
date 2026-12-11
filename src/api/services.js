import axios from 'axios';
import { api, API_BASE_URL } from './client';
import { asList } from '../utils/helpers';

// ---------------------------------------------------------------------------
// Write-payload transform (live API only).
//
// Verified against the live API 2026-12-11 (prefix /Church):
//  - Create/update REQUIRE the nested MediaAsset object next to the image
//    FK (e.g. featuredImage next to featuredImageId). Sending the FK alone
//    400s ("The FeaturedImage field is required").
//  - The nested object must NOT include mediaId: the backend then tries to
//    re-insert the existing media row and 400s. Send only fileName,
//    filePath, fileType, fileSize, altText.
//  - KNOWN SIDE EFFECT: every create/update with an image inserts a
//    DUPLICATE MediaAsset row. The proper fix is backend-side (accept the
//    FK alone); until then this shape is the only one that succeeds.
//  - redirectUrl must not be null (AddNotification 400s); send "" instead.
//  - When no image is picked, omit both the FK and the nested object.
// ---------------------------------------------------------------------------

// Image FK field -> sibling nested-object field, per module.
const IMAGE_FK_FIELDS = {
  news: { featuredImageId: 'featuredImage' },
  events: { eventImageId: 'eventImage' },
  sliders: { imageId: 'image' },
  albums: { coverImageId: 'coverImage' },
  administration: { photoId: 'photo' },
  galleryImages: { mediaId: 'media' },
};

// Keys copied from a MediaAsset record into the nested object (no mediaId).
const MEDIA_OBJECT_KEYS = ['fileName', 'filePath', 'fileType', 'fileSize', 'altText'];

function mediaObjectFromRecord(record) {
  if (!record || typeof record !== 'object') return null;
  const obj = {};
  for (const key of MEDIA_OBJECT_KEYS) obj[key] = record[key] ?? null;
  return obj;
}

async function prepareWritePayload(moduleKey, data) {
  const payload = { ...data };
  // redirectUrl must not be null — send "" when empty.
  if ('redirectUrl' in payload && payload.redirectUrl == null) payload.redirectUrl = '';
  const fkMap = IMAGE_FK_FIELDS[moduleKey];
  if (!fkMap) return payload;
  for (const [fk, nested] of Object.entries(fkMap)) {
    const fkValue = payload[fk];
    if (fkValue != null && fkValue !== '' && Number(fkValue) > 0) {
      // Image picked: the nested object is required, WITHOUT mediaId.
      // Prefer the nested object already in the payload (an update overlays
      // the loaded record, which carries it) when it matches the FK;
      // otherwise fetch the media record by id.
      let nestedObj = null;
      const existing = payload[nested];
      if (existing && typeof existing === 'object' && Number(existing.mediaId) === Number(fkValue)) {
        nestedObj = mediaObjectFromRecord(existing);
      }
      if (!nestedObj || !nestedObj.fileName) {
        const res = await getMediaAssets();
        const found = asList(res).find((m) => Number(m.mediaId) === Number(fkValue));
        if (!found) {
          throw new Error(`Selected image #${fkValue} was not found in the media library. Please pick it again.`);
        }
        nestedObj = mediaObjectFromRecord(found);
      }
      payload[nested] = nestedObj;
    } else {
      // No image picked: omit both the FK and the nested object.
      delete payload[fk];
      delete payload[nested];
    }
  }
  return payload;
}

// ---------------------------------------------------------------------------
// Auth — NOTE: GenerateToken is NOT under /Church, so it uses the API root
// directly.
// ---------------------------------------------------------------------------
export const login = (email, password) =>
  axios.post(`${API_BASE_URL}/User/GenerateToken`, { email, password });

// ---------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------
export const getNews = () => api.get('/GetNews');
export const addNews = (data) =>
  prepareWritePayload('news', data).then((payload) => api.post('/AddNews', payload));
export const updateNews = (data) =>
  prepareWritePayload('news', data).then((payload) => api.put('/UpdateNews', payload));
export const deleteNews = (id) => api.delete(`/DeleteNews/${id}`);

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------
export const getEvents = () => api.get('/GetEvents');
export const addEvent = (data) =>
  prepareWritePayload('events', data).then((payload) => api.post('/AddEvent', payload));
export const updateEvent = (data) =>
  prepareWritePayload('events', data).then((payload) => api.put('/UpdateEvent', payload));
export const deleteEvent = (id) => api.delete(`/DeleteEvent/${id}`);

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
export const getNotifications = () => api.get('/GetNotifications');
export const addNotification = (data) =>
  prepareWritePayload('notifications', data).then((payload) => api.post('/AddNotification', payload));
export const updateNotification = (data) =>
  prepareWritePayload('notifications', data).then((payload) => api.put('/UpdateNotification', payload));
export const deleteNotification = (id) => api.delete(`/DeleteNotification/${id}`);

// ---------------------------------------------------------------------------
// Homepage Sliders
// ---------------------------------------------------------------------------
export const getSliders = () => api.get('/GetSliders');
export const addSlider = (data) =>
  prepareWritePayload('sliders', data).then((payload) => api.post('/AddSlider', payload));
export const updateSlider = (data) =>
  prepareWritePayload('sliders', data).then((payload) => api.put('/UpdateSlider', payload));
export const deleteSlider = (id) => api.delete(`/DeleteSlider/${id}`);

// ---------------------------------------------------------------------------
// Gallery Albums
// ---------------------------------------------------------------------------
export const getGalleryAlbums = () => api.get('/GetGalleryAlbums');
export const addGalleryAlbum = (data) =>
  prepareWritePayload('albums', data).then((payload) => api.post('/AddGalleryAlbum', payload));
export const updateGalleryAlbum = (data) =>
  prepareWritePayload('albums', data).then((payload) => api.put('/UpdateGalleryAlbum', payload));
export const deleteGalleryAlbum = (id) => api.delete(`/DeleteGalleryAlbum/${id}`);

// ---------------------------------------------------------------------------
// Gallery Images
// ---------------------------------------------------------------------------
export const getGalleryImages = (albumId) => api.get(`/GetGalleryImages/${albumId}`);
export const addGalleryImage = (data) =>
  prepareWritePayload('galleryImages', data).then((payload) => api.post('/AddGalleryImage', payload));
export const updateGalleryImage = (data) =>
  prepareWritePayload('galleryImages', data).then((payload) => api.put('/UpdateGalleryImage', payload));
export const deleteGalleryImage = (id) => api.delete(`/DeleteGalleryImage/${id}`);

// ---------------------------------------------------------------------------
// Parish Administration
// ---------------------------------------------------------------------------
export const getParishAdministration = () => api.get('/GetParishAdministration');
export const addParishAdministration = (data) =>
  prepareWritePayload('administration', data).then((payload) => api.post('/AddParishAdministration', payload));
export const updateParishAdministration = (data) =>
  prepareWritePayload('administration', data).then((payload) => api.put('/UpdateParishAdministration', payload));
export const deleteParishAdministration = (id) => api.delete(`/DeleteParishAdministration/${id}`);

// ---------------------------------------------------------------------------
// Media Assets
// ---------------------------------------------------------------------------
export const getMediaAssets = () => api.get('/GetMediaAssets');
export const addMediaAsset = (data) =>
  prepareWritePayload('media', data).then((payload) => api.post('/AddMediaAsset', payload));
export const updateMediaAsset = (data) =>
  prepareWritePayload('media', data).then((payload) => api.put('/UpdateMediaAsset', payload));
export const deleteMediaAsset = (id) => api.delete(`/DeleteMediaAsset/${id}`);

// File upload — verified against the live API 2026-12-11
// (POST /Church/UploadMedia, multipart/form-data → 200
// { success, message, data: { mediaId, fileName, filePath, fileType,
// fileSize, altText } }). Do not set Content-Type manually: the client
// interceptor removes it for FormData so the browser adds the multipart
// boundary.
export const uploadMedia = (file, altText) => {
  const formData = new FormData();
  formData.append('file', file);
  if (altText) formData.append('altText', altText);
  return api.post('/UploadMedia', formData);
};

// Delete file + record — PROPOSED backend endpoint (not verified against the
// live API). The Media Library deletes via DeleteMediaAsset (record only).
export const deleteMedia = (mediaId) => api.delete(`/DeleteMedia/${mediaId}`);
