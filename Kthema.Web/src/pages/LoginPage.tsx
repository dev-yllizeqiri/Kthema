import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { login, register } from '../api/auth';
import type { User } from '../types';

export function LoginPage() {
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register extra fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const result = await login(email, password);

      const nextUser: User = {
        id: String(result.user.id),
        fullName: `${result.user.firstName} ${result.user.lastName}`,
        email: result.user.email,
        role: result.user.role,
      };

      loginWithToken(result.token, nextUser);

      if (nextUser.role === 'ADMIN') {
        navigate('/admin');
      } else if (nextUser.role === 'ORG_STAFF') {
        navigate('/org/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            'Email ose fjalëkalim i pasaktë.'
        );
      } else {
        setError('Ndodhi një gabim gjatë kyçjes.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 8) {
      setError('Fjalëkalimi duhet të ketë të paktën 8 karaktere.');
      return;
    }

    setLoading(true);

    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
      });

      setSuccess('Llogaria u krijua me sukses! Tani mund të kyçeni.');
      setMode('login');
      setPassword('');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.title ||
            'Nuk u arrit regjistrimi. Kontrolloni të dhënat.'
        );
      } else {
        setError('Ndodhi një gabim gjatë regjistrimit.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
            setSuccess('');
          }}
          className={`rounded-lg py-2 text-sm font-medium transition ${
            mode === 'login'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Kyçu
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
            setSuccess('');
          }}
          className={`rounded-lg py-2 text-sm font-medium transition ${
            mode === 'register'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Regjistrohu
        </button>
      </div>

      <h1 className="text-2xl font-bold text-slate-900">
        {mode === 'login' ? 'Kyçu në Kthema' : 'Krijo llogari në Kthema'}
      </h1>

      <p className="mt-1 text-sm text-slate-600">
        {mode === 'login'
          ? "Përdor llogarinë tënde për t'u kyçur."
          : 'Plotëso të dhënat për të krijuar një llogari të re.'}
      </p>

      {success && (
        <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </p>
      )}

      <form
        onSubmit={mode === 'login' ? handleLogin : handleRegister}
        className="mt-6 space-y-4"
      >
        {mode === 'register' && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Emri
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Emri"
                  maxLength={50}
                  required
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Mbiemri
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Mbiemri"
                  maxLength={50}
                  required
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Numri i telefonit
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+383 44 000 000"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email adresa"
            required
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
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
            placeholder={
              mode === 'register' ? 'Të paktën 8 karaktere' : 'Fjalëkalimi'
            }
            minLength={mode === 'register' ? 8 : undefined}
            required
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mode === 'login' ? (
            <>
              <LogIn className="h-4 w-4" />
              {loading ? 'Duke u kyçur...' : 'Kyçu'}
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              {loading ? 'Duke u regjistruar...' : 'Regjistrohu'}
            </>
          )}
        </button>
      </form>
    </div>
  );
}