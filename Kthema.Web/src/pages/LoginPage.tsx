import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Building2, User as UserIcon, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { User } from '../types';

export function LoginPage() {
  const { loginAsRole } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleQuickLogin = (role: User['role'], target: string) => {
    loginAsRole(role, email);
    navigate(target);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Kur lidhet me ASP.NET Core (POST /api/auth/login), roli vjen nga JWT / payload-i i backend-it
    const inferredRole: User['role'] = email.toLowerCase().includes('admin')
      ? 'ADMIN'
      : email.toLowerCase().includes('org')
        ? 'ORG_STAFF'
        : 'USER';
    handleQuickLogin(inferredRole, inferredRole === 'ADMIN' ? '/admin' : inferredRole === 'ORG_STAFF' ? '/org/dashboard' : '/');
  };

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Kyçu në Kthema</h1>
      <p className="mt-1 text-sm text-slate-600">
        Përdor llogarinë tënde ose zgjidh një rol testues për zhvillim lokal.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="p.sh. admin@kthema.al"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Fjalëkalimi</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <LogIn className="h-4 w-4" />
          Kyçu
        </button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Hyrje e shpejtë sipas rolit (testim)
        </p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => handleQuickLogin('USER', '/')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <UserIcon className="h-4 w-4 text-blue-600" />
            User
          </button>
          <button
            type="button"
            onClick={() => handleQuickLogin('ORG_STAFF', '/org/dashboard')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <Building2 className="h-4 w-4 text-emerald-600" />
            Organizatë
          </button>
          <button
            type="button"
            onClick={() => handleQuickLogin('ADMIN', '/admin')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <Shield className="h-4 w-4 text-slate-900" />
            Admin
          </button>
        </div>
      </div>
    </div>
  );
}