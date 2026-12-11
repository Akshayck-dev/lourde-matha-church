import axios from 'axios';
import { api, API_BASE_URL } from './client';
import { isDemoMode } from './demo';
import {
  demoList, demoListGalleryImages, demoCreate, demoUpdate, demoDelete, demoUpload,
} from './mockData';

// ---------------------------------------------------------------------------
// Demo mode: when the demo flag is set, every service below returns data from
// the in-memory mock store (src/api/mockData.js) and makes NO network call at
// all. Responses keep the axios shape ({ data }) so the UI is unchanged.
// ---------------------------------------------------------------------------
const demoOk = (value) => Promise.resolve({ data: value });

// ---------------------------------------------------------------------------
// Auth — NOTE: GenerateToken is NOT under /api/Church, so it uses the API
// root directly. (Demo login is checked client-side in Login.jsx before this
// is ever called.)
// ---------------------------------------------------------------------------
export const login = (email, password) =>
  axios.post(`${API_BASE_URL}/User/GenerateToken`, { email, password });

// ---------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------
export const getNews = () => (isDemoMode() ? demoOk(demoList('news')) : api.get('/GetNews'));
export const addNews = (data) =>
  (isDemoMode() ? demoOk(demoCreate('news', data)) : api.post('/AddNews', data));
export const updateNews = (data) =>
  (isDemoMode() ? demoOk(demoUpdate('news', data)) : api.put('/UpdateNews', data));
export const deleteNews = (id) =>
  (isDemoMode() ? demoOk(demoDelete('news', id)) : api.delete(`/DeleteNews/${id}`));

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------
export const getEvents = () => (isDemoMode() ? demoOk(demoList('events')) : api.get('/GetEvents'));
export const addEvent = (data) =>
  (isDemoMode() ? demoOk(demoCreate('events', data)) : api.post('/AddEvent', data));
export const updateEvent = (data) =>
  (isDemoMode() ? demoOk(demoUpdate('events', data)) : api.put('/UpdateEvent', data));
export const deleteEvent = (id) =>
  (isDemoMode() ? demoOk(demoDelete('events', id)) : api.delete(`/DeleteEvent/${id}`));

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
export const getNotifications = () =>
  (isDemoMode() ? demoOk(demoList('notifications')) : api.get('/GetNotifications'));
export const addNotification = (data) =>
  (isDemoMode() ? demoOk(demoCreate('notifications', data)) : api.post('/AddNotification', data));
export const updateNotification = (data) =>
  (isDemoMode() ? demoOk(demoUpdate('notifications', data)) : api.put('/UpdateNotification', data));
export const deleteNotification = (id) =>
  (isDemoMode() ? demoOk(demoDelete('notifications', id)) : api.delete(`/DeleteNotification/${id}`));

// ---------------------------------------------------------------------------
// Homepage Sliders
// ---------------------------------------------------------------------------
export const getSliders = () => (isDemoMode() ? demoOk(demoList('sliders')) : api.get('/GetSliders'));
export const addSlider = (data) =>
  (isDemoMode() ? demoOk(demoCreate('sliders', data)) : api.post('/AddSlider', data));
export const updateSlider = (data) =>
  (isDemoMode() ? demoOk(demoUpdate('sliders', data)) : api.put('/UpdateSlider', data));
export const deleteSlider = (id) =>
  (isDemoMode() ? demoOk(demoDelete('sliders', id)) : api.delete(`/DeleteSlider/${id}`));

// ---------------------------------------------------------------------------
// Gallery Albums
// ---------------------------------------------------------------------------
export const getGalleryAlbums = () =>
  (isDemoMode() ? demoOk(demoList('albums')) : api.get('/GetGalleryAlbums'));
export const addGalleryAlbum = (data) =>
  (isDemoMode() ? demoOk(demoCreate('albums', data)) : api.post('/AddGalleryAlbum', data));
export const updateGalleryAlbum = (data) =>
  (isDemoMode() ? demoOk(demoUpdate('albums', data)) : api.put('/UpdateGalleryAlbum', data));
export const deleteGalleryAlbum = (id) =>
  (isDemoMode() ? demoOk(demoDelete('albums', id)) : api.delete(`/DeleteGalleryAlbum/${id}`));

// ---------------------------------------------------------------------------
// Gallery Images
// ---------------------------------------------------------------------------
export const getGalleryImages = (albumId) =>
  (isDemoMode() ? demoOk(demoListGalleryImages(albumId)) : api.get(`/GetGalleryImages/${albumId}`));
export const addGalleryImage = (data) =>
  (isDemoMode() ? demoOk(demoCreate('galleryImages', data)) : api.post('/AddGalleryImage', data));
export const updateGalleryImage = (data) =>
  (isDemoMode() ? demoOk(demoUpdate('galleryImages', data)) : api.put('/UpdateGalleryImage', data));
export const deleteGalleryImage = (id) =>
  (isDemoMode() ? demoOk(demoDelete('galleryImages', id)) : api.delete(`/DeleteGalleryImage/${id}`));

// ---------------------------------------------------------------------------
// Parish Administration
// ---------------------------------------------------------------------------
export const getParishAdministration = () =>
  (isDemoMode() ? demoOk(demoList('administration')) : api.get('/GetParishAdministration'));
export const addParishAdministration = (data) =>
  (isDemoMode() ? demoOk(demoCreate('administration', data)) : api.post('/AddParishAdministration', data));
export const updateParishAdministration = (data) =>
  (isDemoMode() ? demoOk(demoUpdate('administration', data)) : api.put('/UpdateParishAdministration', data));
export const deleteParishAdministration = (id) =>
  (isDemoMode() ? demoOk(demoDelete('administration', id)) : api.delete(`/DeleteParishAdministration/${id}`));

// ---------------------------------------------------------------------------
// Media Assets
// ---------------------------------------------------------------------------
export const getMediaAssets = () => (isDemoMode() ? demoOk(demoList('media')) : api.get('/GetMediaAssets'));
export const addMediaAsset = (data) =>
  (isDemoMode() ? demoOk(demoCreate('media', data)) : api.post('/AddMediaAsset', data));
export const updateMediaAsset = (data) =>
  (isDemoMode() ? demoOk(demoUpdate('media', data)) : api.put('/UpdateMediaAsset', data));
export const deleteMediaAsset = (id) =>
  (isDemoMode() ? demoOk(demoDelete('media', id)) : api.delete(`/DeleteMediaAsset/${id}`));

// File upload — PROPOSED backend endpoint (multipart/form-data). The backend
// may not have implemented it yet; callers must handle a 404/400 gracefully.
// Do not set Content-Type manually: the client interceptor removes it for
// FormData so the browser adds the multipart boundary.
// In demo mode the file is kept in memory for this session only (blob URL).
export const uploadMedia = (file, altText) => {
  if (isDemoMode()) {
    return Promise.resolve({
      data: {
        success: true,
        message: 'Uploaded (demo mode — not saved).',
        data: demoUpload(file, altText),
      },
    });
  }
  const formData = new FormData();
  formData.append('file', file);
  if (altText) formData.append('altText', altText);
  return api.post('/UploadMedia', formData);
};

// Delete file + record — PROPOSED backend endpoint (see UploadMedia note).
export const deleteMedia = (mediaId) =>
  (isDemoMode() ? demoOk(demoDelete('media', mediaId)) : api.delete(`/DeleteMedia/${mediaId}`));
