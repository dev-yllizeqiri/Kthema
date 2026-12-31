
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { login } from '../api/auth';
import type { User } from '../types';

export function LoginPage() {
    const { loginWithToken } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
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

    return (
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <h1 className="text-2xl font-bold text-slate-900">
                Kyçu në Kthema
            </h1>

            <p className="mt-1 text-sm text-slate-600">
                Përdor llogarinë tënde për t'u kyçur.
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
                        placeholder="Fjalëkalimi"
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
                    <LogIn className="h-4 w-4" />
                    {loading ? 'Duke u kyçur...' : 'Kyçu'}
                </button>
            </form>
        </div>
    );
}
