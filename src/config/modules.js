import {
  getNews, addNews, updateNews, deleteNews,
  getEvents, addEvent, updateEvent, deleteEvent,
  getNotifications, addNotification, updateNotification, deleteNotification,
  getSliders, addSlider, updateSlider, deleteSlider,
  getGalleryAlbums, addGalleryAlbum, updateGalleryAlbum, deleteGalleryAlbum,
  addGalleryImage, updateGalleryImage, deleteGalleryImage,
  getParishAdministration, addParishAdministration, updateParishAdministration,
  deleteParishAdministration,
} from '../api/services';

// Field types:
//   text, textarea, datetime (datetime-local), date, number, checkbox,
//   media (MediaPicker -> media id), album (album dropdown -> albumId),
//   datalist (text input with suggestions), email, tel, url
//
// Every field name matches the API JSON exactly (camelCase). System fields
// (ids, createdDate, modifiedDate) are never form fields.

export const MODULES = {
  news: {
    key: 'news',
    label: 'News',
    singular: 'News item',
    plural: 'news items',
    tile: '',
    path: '/news',
    idField: 'newsId',
    list: getNews,
    create: addNews,
    update: updateNews,
    remove: deleteNews,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'publishedDate', label: 'Published', type: 'date' },
      { key: 'isPublished', label: 'Published', type: 'bool' },
      { key: 'isFeatured', label: 'Featured', type: 'bool' },
      { key: 'displayOrder', label: 'Order' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'shortDescription', label: 'Short Description', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 6 },
      { name: 'featuredImageId', label: 'Featured Image', type: 'media' },
      { name: 'publishedDate', label: 'Published Date', type: 'datetime' },
      { name: 'isPublished', label: 'Published', type: 'checkbox' },
      { name: 'isFeatured', label: 'Featured', type: 'checkbox' },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
    ],
  },

  events: {
    key: 'events',
    label: 'Events',
    singular: 'Event',
    plural: 'events',
    tile: 'purple',
    path: '/events',
    idField: 'eventId',
    list: getEvents,
    create: addEvent,
    update: updateEvent,
    remove: deleteEvent,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'startDate', label: 'Starts', type: 'date' },
      { key: 'endDate', label: 'Ends', type: 'date' },
      { key: 'venue', label: 'Venue' },
      { key: 'isPublished', label: 'Published', type: 'bool' },
      { key: 'displayOrder', label: 'Order' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea', rows: 5 },
      { name: 'eventImageId', label: 'Event Image', type: 'media' },
      { name: 'startDate', label: 'Start Date', type: 'datetime' },
      { name: 'endDate', label: 'End Date', type: 'datetime' },
      { name: 'venue', label: 'Venue', type: 'text', placeholder: 'Church Auditorium' },
      { name: 'location', label: 'Location', type: 'text', placeholder: 'Kozhikode' },
      { name: 'contactDetails', label: 'Contact Details', type: 'text', placeholder: 'Contact parish office' },
      { name: 'isPublished', label: 'Published', type: 'checkbox' },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
    ],
  },

  notifications: {
    key: 'notifications',
    label: 'Notifications',
    singular: 'Notification',
    plural: 'notifications',
    tile: 'gold',
    path: '/notifications',
    idField: 'notificationId',
    list: getNotifications,
    create: addNotification,
    update: updateNotification,
    remove: deleteNotification,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'notificationType', label: 'Type' },
      { key: 'startDate', label: 'Starts', type: 'date' },
      { key: 'expiryDate', label: 'Expires', type: 'date' },
      { key: 'isPublished', label: 'Published', type: 'bool' },
      { key: 'isImportant', label: 'Important', type: 'bool' },
      { key: 'displayOrder', label: 'Order' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'message', label: 'Message', type: 'textarea', rows: 3, required: true, hint: 'Shown in the homepage notification ticker.' },
      // Only "General" is known from the API doc; the backend has not defined
      // the full list, so this is a free text input, not a fixed dropdown.
      { name: 'notificationType', label: 'Notification Type', type: 'text', placeholder: 'General' },
      { name: 'redirectUrl', label: 'Redirect URL', type: 'url', placeholder: 'https://… (optional)' },
      { name: 'startDate', label: 'Start Date', type: 'datetime' },
      { name: 'expiryDate', label: 'Expiry Date', type: 'datetime' },
      { name: 'isPublished', label: 'Published', type: 'checkbox' },
      { name: 'isImportant', label: 'Important', type: 'checkbox' },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
    ],
  },

  sliders: {
    key: 'sliders',
    label: 'Homepage Sliders',
    singular: 'Slider',
    plural: 'sliders',
    tile: '',
    path: '/sliders',
    idField: 'sliderId',
    list: getSliders,
    create: addSlider,
    update: updateSlider,
    remove: deleteSlider,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'subTitle', label: 'Sub Title' },
      { key: 'buttonText', label: 'Button' },
      { key: 'isActive', label: 'Active', type: 'bool' },
      { key: 'displayOrder', label: 'Order' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'subTitle', label: 'Sub Title', type: 'text', placeholder: 'Faith, hope and love' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'imageId', label: 'Image', type: 'media' },
      { name: 'buttonText', label: 'Button Text', type: 'text', placeholder: 'Learn More' },
      { name: 'buttonUrl', label: 'Button URL', type: 'text', placeholder: '/about' },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
      { name: 'startDate', label: 'Start Date', type: 'datetime', hint: 'Leave empty to show always.' },
      { name: 'endDate', label: 'End Date', type: 'datetime', hint: 'Leave empty to show always.' },
    ],
  },

  albums: {
    key: 'albums',
    label: 'Gallery Albums',
    singular: 'Gallery Album',
    plural: 'gallery albums',
    tile: 'gold',
    path: '/albums',
    idField: 'albumId',
    list: getGalleryAlbums,
    create: addGalleryAlbum,
    update: updateGalleryAlbum,
    remove: deleteGalleryAlbum,
    columns: [
      { key: 'albumName', label: 'Album Name' },
      { key: 'eventDate', label: 'Event Date', type: 'date' },
      { key: 'isPublished', label: 'Published', type: 'bool' },
      { key: 'displayOrder', label: 'Order' },
    ],
    fields: [
      { name: 'albumName', label: 'Album Name', type: 'text', required: true, placeholder: 'Christmas 2026' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'coverImageId', label: 'Cover Image', type: 'media' },
      { name: 'eventDate', label: 'Event Date', type: 'date' },
      { name: 'isPublished', label: 'Published', type: 'checkbox' },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
    ],
  },

  galleryImages: {
    key: 'galleryImages',
    label: 'Gallery Images',
    singular: 'Gallery Image',
    plural: 'gallery images',
    tile: 'purple',
    path: '/gallery-images',
    idField: 'galleryImageId',
    list: null, // fetched per album: getGalleryImages(albumId)
    create: addGalleryImage,
    update: updateGalleryImage,
    remove: deleteGalleryImage,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'mediaId', label: 'Media ID' },
      { key: 'isActive', label: 'Active', type: 'bool' },
      { key: 'displayOrder', label: 'Order' },
    ],
    fields: [
      { name: 'albumId', label: 'Album', type: 'album', required: true, hint: 'Create the album first, then add images to it.' },
      { name: 'mediaId', label: 'Image', type: 'media', required: true },
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
    ],
  },

  administration: {
    key: 'administration',
    label: 'Parish Administration',
    singular: 'Parish Member',
    plural: 'parish members',
    tile: 'green',
    path: '/administration',
    idField: 'administrationId',
    list: getParishAdministration,
    create: addParishAdministration,
    update: updateParishAdministration,
    remove: deleteParishAdministration,
    columns: [
      { key: 'memberName', label: 'Name' },
      { key: 'designation', label: 'Designation' },
      { key: 'displayTitle', label: 'Display Title' },
      { key: 'mobileNumber', label: 'Mobile' },
      { key: 'isActive', label: 'Active', type: 'bool' },
      { key: 'displayOrder', label: 'Order' },
    ],
    fields: [
      {
        name: 'designation', label: 'Designation', type: 'datalist', required: true,
        options: ['Vicar', 'Assistant Vicar', 'Secretary', 'Kappiyar', 'Kaikkarans'],
      },
      { name: 'displayTitle', label: 'Display Title', type: 'text', placeholder: 'Parish Priest' },
      { name: 'memberName', label: 'Member Name', type: 'text', required: true },
      { name: 'photoId', label: 'Photo', type: 'media' },
      { name: 'mobileNumber', label: 'Mobile Number', type: 'tel' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'displayOrder', label: 'Display Order', type: 'number' },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
      { name: 'startDate', label: 'Start Date', type: 'date', hint: 'Leave empty if not applicable.' },
      { name: 'endDate', label: 'End Date', type: 'date', hint: 'Leave empty if not applicable.' },
    ],
  },
};

// Sidebar navigation, grouped as in the redesign. Events is a normal,
// working item (the reference preview shows it disabled, but the panel's
// Events CRUD is live and stays enabled).
export const NAV_GROUPS = [
  {
    group: 'Overview',
    items: [{ label: 'Dashboard', path: '/', icon: 'dashboard' }],
  },
  {
    group: 'Content',
    items: [
      { label: 'News', path: '/news', icon: 'news' },
      { label: 'Events', path: '/events', icon: 'events' },
      { label: 'Notifications', path: '/notifications', icon: 'notifications' },
      { label: 'Homepage Sliders', path: '/sliders', icon: 'sliders' },
    ],
  },
  {
    group: 'Gallery',
    items: [
      { label: 'Gallery Albums', path: '/albums', icon: 'albums' },
      { label: 'Gallery Images', path: '/gallery-images', icon: 'images' },
      { label: 'Media Library', path: '/media', icon: 'media' },
    ],
  },
  {
    group: 'Parish',
    items: [{ label: 'Parish Administration', path: '/administration', icon: 'administration' }],
  },
];

// Flat list of all nav items (label + path), derived from the groups.
export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);
