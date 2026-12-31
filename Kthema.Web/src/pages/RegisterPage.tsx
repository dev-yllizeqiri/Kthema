
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import axios from 'axios';
import { register } from '../api/auth';

export function RegisterPage() {

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (
            !firstName.trim() ||
            !lastName.trim() ||
            !email.trim() ||
            !phoneNumber.trim() ||
            !password
        ) {
            setError('Plotëso të gjitha fushat.');
            return;
        }

        if (firstName.trim().length < 2 || lastName.trim().length < 2) {
            setError('Emri dhe mbiemri duhet të kenë së paku 2 karaktere.');
            return;
        }

        if (phoneNumber.trim().length < 7) {
            setError('Numri i telefonit duhet të ketë së paku 7 karaktere.');
            return;
        }

        if (password.length < 8 || password.length > 128) {
            setError('Fjalëkalimi duhet të ketë 8 deri në 128 karaktere.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Fjalëkalimet nuk përputhen.');
            return;
        }

        try {
            setLoading(true);

            const message = await register({
                firstName,
                lastName,
                email,
                phoneNumber,
                password,
            });

            setSuccess(message);
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                const message = err.response?.data?.message;

                setError(
                    typeof message === 'string'
                        ? message
                        : 'Regjistrimi dështoi. Kontrollo të dhënat dhe provo përsëri.'
                );
            } else {
                setError('Ndodhi një gabim. Provo përsëri.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="mx-auto max-w-lg rounded-2xl border border-green-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <UserPlus className="h-6 w-6" />
                </div>

                <h1 className="text-2xl font-bold text-slate-900">
                    Regjistrimi u krye!
                </h1>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                    {success}
                </p>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                    Kontrollo edhe dosjen Spam/Junk nëse email-i nuk shfaqet në Inbox.
                    Pas verifikimit mund të kyçesh në KTHEMA.
                </p>

                <Link
                    to="/login"
                    className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                    Vazhdo te kyçja
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-bold text-slate-900">
                Krijo llogari në KTHEMA
            </h1>

            <p className="mt-1 text-sm text-slate-600">
                Regjistrohu për të publikuar dhe kërkuar gjësendet e humbura.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Emri
                        </label>
                        <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            autoComplete="given-name"
                            minLength={2}
                            maxLength={50}
                            required
                            disabled={loading}
                            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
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
                            autoComplete="family-name"
                            minLength={2}
                            maxLength={50}
                            required
                            disabled={loading}
                            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                        />
                    </div>
                </div>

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
                        maxLength={254}
                        required
                        disabled={loading}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Numri i telefonit
                    </label>
                    <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+383 4X XXX XXX"
                        autoComplete="tel"
                        minLength={7}
                        maxLength={20}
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
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={128}
                        required
                        disabled={loading}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700">
                        Konfirmo fjalëkalimin
                    </label>
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={128}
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
                    <UserPlus className="h-4 w-4" />
                    {loading ? 'Duke u regjistruar...' : 'Regjistrohu'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
                Ke tashmë llogari?{' '}
                <Link to="/login" className="font-semibold text-blue-600 hover:underline">
                    Kyçu këtu
                </Link>
            </p>
        </div>
    );
}
