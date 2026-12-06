import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="nothing-panel-strong rounded-2xl px-6 py-5 flex items-center gap-3 text-[#DBE0EB]">
          <Loader2 className="w-4 h-4 animate-spin text-[#DBE0EB]" />
          <span className="text-xs uppercase tracking-[0.18em]">
            SYS // INITIALIZING...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="nothing-panel-strong rounded-2xl px-6 py-5 flex items-center gap-3 text-[#DBE0EB]">
          <Loader2 className="w-4 h-4 animate-spin text-[#DBE0EB]" />
          <span className="text-xs uppercase tracking-[0.18em]">
            SYS // LOADING...
          </span>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};
