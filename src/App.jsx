
import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Notes from './pages/Notes.jsx';
import Saved from './pages/Saved.jsx';
import Settings from './pages/Settings.jsx';
import Admin from './pages/Admin.jsx';
import RoleManagement from './pages/RoleManagement.jsx';

const Analytics = lazy(() => import('./pages/Analytics.tsx'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/home" element={<Home />} />
      <Route path="/notes" element={<Notes />} />
      <Route path="/saved" element={<Saved />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/admin" element={<Admin />} />
      <Route
        path="/admin/analytics"
        element={
          <Suspense fallback={null}>
            <Analytics />
          </Suspense>
        }
      />
      <Route path="/roles" element={<RoleManagement />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
