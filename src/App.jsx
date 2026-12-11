import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { ModuleList } from './components/Crud';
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

// Add / Edit forms open as modals over the list — there are no form routes.
function crudRoutes(moduleKey, base) {
  return <Route path={base} element={<ModuleListRoute moduleKey={moduleKey} />} />;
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
        {crudRoutes('administration', '/administration')}
        <Route path="/media" element={<MediaLibrary />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
