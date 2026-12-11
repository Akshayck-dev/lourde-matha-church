// ---------------------------------------------------------------------------
// Demo data — realistic sample records for every module, using the church's
// real facts where sensible (real hero slides, real ticker texts, the real
// vicar). Every record uses the exact API field names and a realistic integer
// ID. Media filePaths point at real photos on lourdemathathalayanad.in that
// are known to exist; the one PDF record is a non-image so no preview is
// attempted for it.
//
// The store is an in-memory copy: mutations change it for the current session
// only and are never sent anywhere. Reloading the page resets it.
// ---------------------------------------------------------------------------

const SITE = 'https://lourdemathathalayanad.in';

const initial = {
  news: [
    {
      newsId: 1,
      title: 'Christmas Celebration',
      shortDescription: 'Christmas celebration at our church',
      description:
        'Join us for the Christmas celebration — Holy Mass at 7:00 PM on Christmas Eve and 7:00 AM on Christmas Day, followed by carol singing.',
      featuredImageId: 1,
      publishedDate: '2026-12-25T00:00:00',
      isPublished: true,
      isFeatured: true,
      displayOrder: 1,
      createdDate: '2026-12-05T00:00:00',
      modifiedDate: null,
    },
    {
      newsId: 2,
      title: 'Parish Feast — February 10 & 11',
      shortDescription: 'Annual feast of Our Lady of Lourdes',
      description:
        'The parish feast of Our Lady of Lourdes will be celebrated on February 10 & 11 with Holy Mass, procession and novena.',
      featuredImageId: 6,
      publishedDate: '2027-02-10T00:00:00',
      isPublished: true,
      isFeatured: false,
      displayOrder: 2,
      createdDate: '2026-12-06T00:00:00',
      modifiedDate: null,
    },
    {
      newsId: 3,
      title: 'Parish Council Meeting',
      shortDescription: 'Parish council meets this Sunday at 2:00 PM',
      description:
        'All parish council members are requested to attend the meeting on Sunday at 2:00 PM in the parish hall.',
      featuredImageId: null,
      publishedDate: '2026-12-13T00:00:00',
      isPublished: true,
      isFeatured: false,
      displayOrder: 3,
      createdDate: '2026-12-08T00:00:00',
      modifiedDate: null,
    },
  ],

  events: [
    {
      eventId: 1,
      title: 'Parish Annual Feast',
      description:
        'Annual parish celebration of Our Lady of Lourdes — Holy Mass, procession and agape.',
      eventImageId: 6,
      startDate: '2027-02-10T09:00:00',
      endDate: '2027-02-11T18:00:00',
      venue: 'Lourde Matha Church',
      location: 'Thalayanad',
      contactDetails: 'Contact parish office',
      isPublished: true,
      displayOrder: 1,
      createdDate: '2026-12-05T00:00:00',
      modifiedDate: null,
    },
    {
      eventId: 2,
      title: 'Christmas Holy Mass',
      description:
        'Christmas Eve Holy Mass at 7:00 PM and Christmas Day Holy Mass at 7:00 AM, followed by carol singing.',
      eventImageId: 1,
      startDate: '2026-12-24T19:00:00',
      endDate: '2026-12-25T09:00:00',
      venue: 'Lourde Matha Church',
      location: 'Thalayanad',
      contactDetails: 'Contact parish office',
      isPublished: true,
      displayOrder: 2,
      createdDate: '2026-12-05T00:00:00',
      modifiedDate: null,
    },
    {
      eventId: 3,
      title: 'Mathruvedi Meeting',
      description:
        'Mathruvedi meeting for all members — Sunday at 4:00 PM in the parish hall.',
      eventImageId: null,
      startDate: '2026-12-14T16:00:00',
      endDate: '2026-12-14T17:30:00',
      venue: 'Parish Hall',
      location: 'Thalayanad',
      contactDetails: 'Contact parish office',
      isPublished: true,
      displayOrder: 3,
      createdDate: '2026-12-08T00:00:00',
      modifiedDate: null,
    },
  ],

  notifications: [
    {
      notificationId: 1,
      title: 'Church Collection',
      message:
        "Last Sunday's Church Collection: ₹5,735/-. Thank you for your generous contributions!",
      notificationType: 'General',
      redirectUrl: null,
      startDate: '2026-12-07T00:00:00',
      expiryDate: '2026-12-14T00:00:00',
      isPublished: true,
      isImportant: false,
      displayOrder: 1,
      createdDate: '2026-12-07T00:00:00',
    },
    {
      notificationId: 2,
      title: 'Parish Council Meeting',
      message:
        'Parish Council Meeting – Coming Sunday at 2:00 PM. All members are requested to attend.',
      notificationType: 'General',
      redirectUrl: null,
      startDate: '2026-12-07T00:00:00',
      expiryDate: '2026-12-14T00:00:00',
      isPublished: true,
      isImportant: true,
      displayOrder: 2,
      createdDate: '2026-12-07T00:00:00',
    },
    {
      notificationId: 3,
      title: 'Mathruvedi Meeting',
      message:
        'Mathruvedi Meeting – Coming Sunday at 4:00 PM. All members are requested to participate.',
      notificationType: 'General',
      redirectUrl: null,
      startDate: '2026-12-07T00:00:00',
      expiryDate: '2026-12-14T00:00:00',
      isPublished: true,
      isImportant: false,
      displayOrder: 3,
      createdDate: '2026-12-07T00:00:00',
    },
  ],

  sliders: [
    {
      sliderId: 1,
      title: 'Welcome to Lourde Matha Church',
      subTitle: 'Thalayanad · Est. 1935',
      description:
        'A Catholic parish under the patronage of Our Lady of Lourdes, open every day.',
      imageId: 1,
      buttonText: 'Mass Timings',
      buttonUrl: '/services#schedule',
      displayOrder: 1,
      isActive: true,
      startDate: null,
      endDate: null,
      createdDate: '2026-12-05T00:00:00',
    },
    {
      sliderId: 2,
      title: 'A House of Prayer, Open Every Day',
      subTitle: 'Holy Mass: Sunday 7:00 & 9:30 AM',
      description: 'The facade of Lourde Matha Church, Thalayanad.',
      imageId: 2,
      buttonText: 'Our Story',
      buttonUrl: '/about',
      displayOrder: 2,
      isActive: true,
      startDate: null,
      endDate: null,
      createdDate: '2026-12-05T00:00:00',
    },
    {
      sliderId: 3,
      title: 'Under Her Mantle of Grace',
      subTitle: 'Sanctuary',
      description: 'The sanctuary of Lourde Matha Church.',
      imageId: 3,
      buttonText: 'Plan a Visit',
      buttonUrl: '/contact-us',
      displayOrder: 3,
      isActive: true,
      startDate: null,
      endDate: null,
      createdDate: '2026-12-05T00:00:00',
    },
    {
      sliderId: 4,
      title: 'Our Lady of Lourdes, Pray for Us',
      subTitle: 'Feast: February 10 & 11',
      description: 'Statue of Our Lady of Lourdes at Thalayanad.',
      imageId: 4,
      buttonText: 'Offerings',
      buttonUrl: '/offerings',
      displayOrder: 4,
      isActive: true,
      startDate: null,
      endDate: null,
      createdDate: '2026-12-05T00:00:00',
    },
  ],

  albums: [
    {
      albumId: 1,
      albumName: 'Christmas 2026',
      description: 'Photos from the Christmas celebration',
      coverImageId: 1,
      eventDate: '2026-12-25T00:00:00',
      isPublished: true,
      displayOrder: 1,
      createdDate: '2026-12-05T00:00:00',
    },
    {
      albumId: 2,
      albumName: 'Parish Feast 2026',
      description: 'Photos from the parish feast of Our Lady of Lourdes',
      coverImageId: 6,
      eventDate: '2026-02-11T00:00:00',
      isPublished: true,
      displayOrder: 2,
      createdDate: '2026-12-05T00:00:00',
    },
  ],

  galleryImages: [
    {
      galleryImageId: 1,
      albumId: 1,
      mediaId: 1,
      title: 'Church Exterior',
      description: 'The church exterior at Christmas',
      displayOrder: 1,
      isActive: true,
      createdDate: '2026-12-05T00:00:00',
    },
    {
      galleryImageId: 2,
      albumId: 1,
      mediaId: 2,
      title: 'Facade',
      description: 'The church facade',
      displayOrder: 2,
      isActive: true,
      createdDate: '2026-12-05T00:00:00',
    },
    {
      galleryImageId: 3,
      albumId: 1,
      mediaId: 3,
      title: 'Sanctuary',
      description: 'The sanctuary during Christmas Mass',
      displayOrder: 3,
      isActive: true,
      createdDate: '2026-12-05T00:00:00',
    },
    {
      galleryImageId: 4,
      albumId: 2,
      mediaId: 6,
      title: 'Parish Feast',
      description: 'Feast day photograph',
      displayOrder: 1,
      isActive: true,
      createdDate: '2026-12-05T00:00:00',
    },
    {
      galleryImageId: 5,
      albumId: 2,
      mediaId: 7,
      title: 'Feast Procession',
      description: 'Procession during the parish feast',
      displayOrder: 2,
      isActive: true,
      createdDate: '2026-12-05T00:00:00',
    },
  ],

  administration: [
    {
      administrationId: 1,
      designation: 'Vicar',
      displayTitle: 'Parish Priest',
      memberName: 'V. Rev. Fr Alex Thannikunnel',
      photoId: 5,
      mobileNumber: '',
      email: '',
      description: 'Vicar of Lourde Matha Church, Thalayanad since May 2025.',
      displayOrder: 1,
      isActive: true,
      startDate: '2025-05-17T00:00:00',
      endDate: null,
      createdDate: '2026-12-05T00:00:00',
      modifiedDate: null,
    },
    {
      administrationId: 2,
      designation: 'Assistant Vicar',
      displayTitle: 'Assistant Parish Priest',
      memberName: 'Assistant Parish Priest',
      photoId: null,
      mobileNumber: '',
      email: '',
      description: 'Assistant vicar of the parish.',
      displayOrder: 2,
      isActive: true,
      startDate: null,
      endDate: null,
      createdDate: '2026-12-05T00:00:00',
      modifiedDate: null,
    },
    {
      administrationId: 3,
      designation: 'Secretary',
      displayTitle: 'Office Secretary',
      memberName: 'Parish Office',
      photoId: null,
      mobileNumber: '',
      email: '',
      description: 'Parish office secretary.',
      displayOrder: 3,
      isActive: true,
      startDate: null,
      endDate: null,
      createdDate: '2026-12-05T00:00:00',
      modifiedDate: null,
    },
    {
      administrationId: 4,
      designation: 'Kappiyar',
      displayTitle: 'Sacristan',
      memberName: 'Sacristan',
      photoId: null,
      mobileNumber: '',
      email: '',
      description: 'Sacristan of the parish.',
      displayOrder: 4,
      isActive: true,
      startDate: null,
      endDate: null,
      createdDate: '2026-12-05T00:00:00',
      modifiedDate: null,
    },
    {
      administrationId: 5,
      designation: 'Kaikkarans',
      displayTitle: 'Parish Trustees',
      memberName: 'Parish Trustees',
      photoId: null,
      mobileNumber: '',
      email: '',
      description: 'Trustees of the parish.',
      displayOrder: 5,
      isActive: true,
      startDate: null,
      endDate: null,
      createdDate: '2026-12-05T00:00:00',
      modifiedDate: null,
    },
  ],

  media: [
    {
      mediaId: 1,
      fileName: 'hero-desktop-church.jpg',
      filePath: `${SITE}/assets/images/hero-desktop-church.jpg`,
      fileType: 'image/jpeg',
      fileSize: 245678,
      altText: 'Church exterior with the red steps and Risen Christ grotto',
      createdDate: '2026-12-05T00:00:00',
    },
    {
      mediaId: 2,
      fileName: 'hero-slide2-facade.jpg',
      filePath: `${SITE}/assets/images/hero-slide2-facade.jpg`,
      fileType: 'image/jpeg',
      fileSize: 198432,
      altText: 'Church facade',
      createdDate: '2026-12-05T00:00:00',
    },
    {
      mediaId: 3,
      fileName: 'hero-slide3-interior.jpg',
      filePath: `${SITE}/assets/images/hero-slide3-interior.jpg`,
      fileType: 'image/jpeg',
      fileSize: 210987,
      altText: 'Sanctuary',
      createdDate: '2026-12-05T00:00:00',
    },
    {
      mediaId: 4,
      fileName: 'hero-slide4-our-lady.jpg',
      filePath: `${SITE}/assets/images/hero-slide4-our-lady.jpg`,
      fileType: 'image/jpeg',
      fileSize: 176543,
      altText: 'Statue of Our Lady of Lourdes',
      createdDate: '2026-12-05T00:00:00',
    },
    {
      mediaId: 5,
      fileName: 'vicar-fr-alex-diocese.jpg',
      filePath: `${SITE}/assets/images/vicar-fr-alex-diocese.jpg`,
      fileType: 'image/jpeg',
      fileSize: 98432,
      altText: 'V. Rev. Fr Alex Thannikunnel, Vicar',
      createdDate: '2026-12-05T00:00:00',
    },
    {
      mediaId: 6,
      fileName: 'gallery-real-01.jpg',
      filePath: `${SITE}/assets/images/gallery-real-01.jpg`,
      fileType: 'image/jpeg',
      fileSize: 224567,
      altText: 'Parish photograph',
      createdDate: '2026-12-05T00:00:00',
    },
    {
      mediaId: 7,
      fileName: 'gallery-real-02.jpg',
      filePath: `${SITE}/assets/images/gallery-real-02.jpg`,
      fileType: 'image/jpeg',
      fileSize: 201234,
      altText: 'Parish photograph',
      createdDate: '2026-12-05T00:00:00',
    },
    {
      mediaId: 8,
      fileName: 'sunday-bulletin.pdf',
      filePath: `${SITE}/assets/notices/sunday-bulletin.pdf`,
      fileType: 'application/pdf',
      fileSize: 48210,
      altText: 'Sunday bulletin (sample)',
      createdDate: '2026-12-05T00:00:00',
    },
  ],
};

export const ID_FIELDS = {
  news: 'newsId',
  events: 'eventId',
  notifications: 'notificationId',
  sliders: 'sliderId',
  albums: 'albumId',
  galleryImages: 'galleryImageId',
  administration: 'administrationId',
  media: 'mediaId',
};

// In-memory working copy (session only). Demo-created records get IDs 100+.
const store = JSON.parse(JSON.stringify(initial));
const nextId = Object.fromEntries(Object.keys(initial).map((k) => [k, 100]));

function nowIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function demoList(moduleKey) {
  return [...(store[moduleKey] || [])];
}

export function demoListGalleryImages(albumId) {
  // No album filter (e.g. an edit link without ?album=) returns every
  // image, so the record can still be found. The real API has no global
  // list endpoint, so this fallback only applies to the demo store.
  if (albumId == null || albumId === '') return [...store.galleryImages];
  return store.galleryImages.filter((img) => String(img.albumId) === String(albumId));
}

export function demoCreate(moduleKey, payload) {
  const idField = ID_FIELDS[moduleKey];
  const record = {
    ...payload,
    [idField]: nextId[moduleKey]++,
    createdDate: nowIso(),
  };
  if ('modifiedDate' in (initial[moduleKey][0] || {})) record.modifiedDate = null;
  store[moduleKey].push(record);
  return record;
}

export function demoUpdate(moduleKey, payload) {
  const idField = ID_FIELDS[moduleKey];
  const idx = store[moduleKey].findIndex((r) => String(r[idField]) === String(payload[idField]));
  if (idx === -1) throw new Error(`Record #${payload[idField]} was not found (demo data).`);
  const record = { ...store[moduleKey][idx], ...payload, modifiedDate: nowIso() };
  store[moduleKey][idx] = record;
  return record;
}

export function demoDelete(moduleKey, id) {
  const idField = ID_FIELDS[moduleKey];
  const idx = store[moduleKey].findIndex((r) => String(r[idField]) === String(id));
  if (idx === -1) throw new Error(`Record #${id} was not found (demo data).`);
  store[moduleKey].splice(idx, 1);
  return true;
}

// Demo "upload": keeps the file in memory for this session only. The preview
// uses a blob URL (helpers.mediaUrl passes blob: URLs through unchanged).
export function demoUpload(file, altText) {
  const record = {
    mediaId: nextId.media++,
    fileName: file.name,
    filePath: URL.createObjectURL(file),
    fileType: file.type || 'image/jpeg',
    fileSize: file.size,
    altText: altText || '',
    createdDate: nowIso(),
  };
  store.media.push(record);
  return record;
}
