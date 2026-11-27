import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { PageLoader } from './ui';

export default function ProtectedRoute({ children }) {
  const status = useAuth((state) => state.status);
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center">
        <PageLoader label="Verificando tu sesión..." />
      </div>
    );
  }

  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
