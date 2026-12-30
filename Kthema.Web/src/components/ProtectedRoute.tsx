import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { User } from '../types';

interface Props {
  allowedRoles: User['role'][];
  children: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: Props) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Nuk keni të drejta të mjaftueshme për këtë faqe. Roli aktual: <strong>{user.role}</strong>.
      </div>
    );
  }

  return <>{children}</>;
}