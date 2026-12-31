
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { login } from '../api/auth';

export function LoginPage() {
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError('');

    if (!email.trim() || !password) {
      setError('Plotëso email-in dhe fjalëkalimin.');
      return;
    }

    try {
      setLoading(true);

      const result = await login(email, password);

      loginWithToken(result.token, result.user);

      switch (result.user.role) {
        case 'ADMIN':
          navigate('/admin', { replace: true });
          break;

        case 'ORG_STAFF':
          navigate('/org/dashboard', { replace: true });
          break;

        default:
          navigate('/', { replace: true });
          break;
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const message = err.response?.data?.message;

        setError(
          typeof message === 'string'
            ? message
            : 'Nuk mund të kyçesh. Kontrollo të dhënat dhe provo përsëri.'
        );
      } else {
        setError('Ndodhi një gabim. Provo përsëri.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">
        Kyçu në Kthema
      </h1>

      <p className="mt-1 text-sm text-slate-600">
        Përdor llogarinë tënde për të vazhduar.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="p.sh. email@example.com"
            autoComplete="email"
            required
            disabled={loading}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Fjalëkalimi
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Shkruaj fjalëkalimin"
            autoComplete="current-password"
            required
            disabled={loading}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" />
          {loading ? 'Duke u kyçur...' : 'Kyçu'}
        </button>
      </form>
    </div>
  );
}
