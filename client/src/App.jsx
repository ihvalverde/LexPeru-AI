import { useEffect } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Compass } from 'lucide-react';
import { useAuth } from './store/auth';
import { applyTheme, useTheme } from './store/theme';
import ProtectedRoute from './components/ProtectedRoute';
import Shell from './components/Shell';
import { Button } from './components/ui';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import NewCase from './pages/NewCase';
import CaseDetail from './pages/CaseDetail';
import Library from './pages/Library';
import Documents from './pages/Documents';
import Settings from './pages/Settings';

function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <div className="text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
          <Compass className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">Página no encontrada</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          La ruta que buscas no existe o fue movida.
        </p>
        <Link to="/app" className="mt-6 inline-block">
          <Button>Volver al panel</Button>
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  const bootstrap = useAuth((state) => state.bootstrap);
  const status = useAuth((state) => state.status);
  const mode = useTheme((state) => state.mode);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    applyTheme(mode);
  }, [mode]);

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3800,
          style: {
            background: '#0B1220',
            color: '#F8FAFC',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '14px',
            fontSize: '13px',
            padding: '10px 14px',
            boxShadow: '0 18px 50px rgba(2,6,23,0.45)',
          },
          success: { iconTheme: { primary: '#34D399', secondary: '#0B1220' } },
          error: { iconTheme: { primary: '#FB7185', secondary: '#0B1220' } },
        }}
      />

      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/login"
          element={status === 'authenticated' ? <Navigate to="/app" replace /> : <Auth mode="login" />}
        />
        <Route
          path="/register"
          element={status === 'authenticated' ? <Navigate to="/app" replace /> : <Auth mode="register" />}
        />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <Shell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="nuevo" element={<NewCase />} />
          <Route path="casos/:id" element={<CaseDetail />} />
          <Route path="biblioteca" element={<Library />} />
          <Route path="documentos" element={<Documents />} />
          <Route path="ajustes" element={<Settings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
