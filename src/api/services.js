import axios from 'axios';
import { api, API_BASE_URL } from './client';

// ---------------------------------------------------------------------------
// Auth — NOTE: GenerateToken is NOT under /api/Church, so it uses the API
// root directly.
// ---------------------------------------------------------------------------
export const login = (email, password) =>
  axios.post(`${API_BASE_URL}/User/GenerateToken`, { email, password });

// ---------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------
export const getNews = () => api.get('/GetNews');
export const addNews = (data) => api.post('/AddNews', data);
export const updateNews = (data) => api.put('/UpdateNews', data);
export const deleteNews = (id) => api.delete(`/DeleteNews/${id}`);

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------
export const getEvents = () => api.get('/GetEvents');
export const addEvent = (data) => api.post('/AddEvent', data);
export const updateEvent = (data) => api.put('/UpdateEvent', data);
export const deleteEvent = (id) => api.delete(`/DeleteEvent/${id}`);

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
export const getNotifications = () => api.get('/GetNotifications');
export const addNotification = (data) => api.post('/AddNotification', data);
export const updateNotification = (data) => api.put('/UpdateNotification', data);
export const deleteNotification = (id) => api.delete(`/DeleteNotification/${id}`);

// ---------------------------------------------------------------------------
// Homepage Sliders
// ---------------------------------------------------------------------------
export const getSliders = () => api.get('/GetSliders');
export const addSlider = (data) => api.post('/AddSlider', data);
export const updateSlider = (data) => api.put('/UpdateSlider', data);
export const deleteSlider = (id) => api.delete(`/DeleteSlider/${id}`);

// ---------------------------------------------------------------------------
// Gallery Albums
// ---------------------------------------------------------------------------
export const getGalleryAlbums = () => api.get('/GetGalleryAlbums');
export const addGalleryAlbum = (data) => api.post('/AddGalleryAlbum', data);
export const updateGalleryAlbum = (data) => api.put('/UpdateGalleryAlbum', data);
export const deleteGalleryAlbum = (id) => api.delete(`/DeleteGalleryAlbum/${id}`);

// ---------------------------------------------------------------------------
// Gallery Images
// ---------------------------------------------------------------------------
export const getGalleryImages = (albumId) => api.get(`/GetGalleryImages/${albumId}`);
export const addGalleryImage = (data) => api.post('/AddGalleryImage', data);
export const updateGalleryImage = (data) => api.put('/UpdateGalleryImage', data);
export const deleteGalleryImage = (id) => api.delete(`/DeleteGalleryImage/${id}`);

// ---------------------------------------------------------------------------
// Parish Administration
// ---------------------------------------------------------------------------
export const getParishAdministration = () => api.get('/GetParishAdministration');
export const addParishAdministration = (data) =>
  api.post('/AddParishAdministration', data);
export const updateParishAdministration = (data) =>
  api.put('/UpdateParishAdministration', data);
export const deleteParishAdministration = (id) =>
  api.delete(`/DeleteParishAdministration/${id}`);

// ---------------------------------------------------------------------------
// Media Assets
// ---------------------------------------------------------------------------
export const getMediaAssets = () => api.get('/GetMediaAssets');
export const addMediaAsset = (data) => api.post('/AddMediaAsset', data);
export const updateMediaAsset = (data) => api.put('/UpdateMediaAsset', data);
export const deleteMediaAsset = (id) => api.delete(`/DeleteMediaAsset/${id}`);

// File upload — PROPOSED backend endpoint (multipart/form-data). The backend
// may not have implemented it yet; callers must handle a 404/400 gracefully.
// Do not set Content-Type manually: the client interceptor removes it for
// FormData so the browser adds the multipart boundary.
export const uploadMedia = (file, altText) => {
  const formData = new FormData();
  formData.append('file', file);
  if (altText) formData.append('altText', altText);
  return api.post('/UploadMedia', formData);
};

// Delete file + record — PROPOSED backend endpoint (see UploadMedia note).
export const deleteMedia = (mediaId) => api.delete(`/DeleteMedia/${mediaId}`);
