import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, PlusCircle, Building2, Shield, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            K
          </span>
          <span>Kthema</span>
        </Link>

        <nav className="flex items-center gap-6">
          <NavLink to="/" end className={linkClass}>
            <span className="inline-flex items-center gap-1.5">
              <Search className="h-4 w-4" />
              Shfleto
            </span>
          </NavLink>
          <NavLink to="/publish" className={linkClass}>
            <span className="inline-flex items-center gap-1.5">
              <PlusCircle className="h-4 w-4" />
              Publiko
            </span>
          </NavLink>
          <NavLink to="/org/dashboard" className={linkClass}>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4" />
              Organizata
            </span>
          </NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={linkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-4 w-4" />
                Admin
              </span>
            </NavLink>
          )}
        </nav>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-slate-600 sm:inline">
              {user.role}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              Dil
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <LogIn className="h-4 w-4" />
            Kyçu
          </Link>
        )}
      </div>
    </header>
  );
}