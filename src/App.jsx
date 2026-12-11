import { Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import Layout from './components/Layout';
import { ModuleList, ModuleForm } from './components/Crud';
import { MODULES } from './config/modules';
import { TOKEN_KEY } from './api/client';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import GalleryImagesPage from './pages/GalleryImagesPage';
import MediaLibrary from './pages/MediaLibrary';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function ModuleListRoute({ moduleKey }) {
  return <ModuleList module={MODULES[moduleKey]} />;
}

function ModuleFormRoute({ moduleKey }) {
  const { id } = useParams();
  const [search] = useSearchParams();
  const album = search.get('album');
  const albumId = album ? Number(album) : null;
  return (
    <ModuleForm
      module={MODULES[moduleKey]}
      id={id ? Number(id) : null}
      listArgs={moduleKey === 'galleryImages' && albumId ? [albumId] : []}
      defaultAlbumId={moduleKey === 'galleryImages' ? albumId : null}
    />
  );
}

function crudRoutes(moduleKey, base) {
  return (
    <>
      <Route path={base} element={<ModuleListRoute moduleKey={moduleKey} />} />
      <Route path={`${base}/new`} element={<ModuleFormRoute moduleKey={moduleKey} />} />
      <Route path={`${base}/:id/edit`} element={<ModuleFormRoute moduleKey={moduleKey} />} />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        {crudRoutes('news', '/news')}
        {crudRoutes('events', '/events')}
        {crudRoutes('notifications', '/notifications')}
        {crudRoutes('sliders', '/sliders')}
        {crudRoutes('albums', '/albums')}
        <Route path="/gallery-images" element={<GalleryImagesPage />} />
        <Route path="/gallery-images/new" element={<ModuleFormRoute moduleKey="galleryImages" />} />
        <Route path="/gallery-images/:id/edit" element={<ModuleFormRoute moduleKey="galleryImages" />} />
        {crudRoutes('administration', '/administration')}
        <Route path="/media" element={<MediaLibrary />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
