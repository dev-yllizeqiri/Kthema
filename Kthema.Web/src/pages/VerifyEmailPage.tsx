
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { verifyEmail } from '../api/auth';

export function VerifyEmailPage() {
    const [searchParams] = useSearchParams();

    const [message, setMessage] = useState('Duke verifikuar email-in...');
    const [error, setError] = useState(false);

    useEffect(() => {
        const token = searchParams.get('token');

        if (!token) {
            setMessage('Linku nuk përmban token verifikimi.');
            setError(true);
            return;
        }

        let cancelled = false;

        const verify = async () => {
            try {
                const result = await verifyEmail(token);

                if (!cancelled) {
                    setMessage(result);
                    setError(false);
                }
            } catch (err: unknown) {
                if (cancelled) return;

                if (axios.isAxiosError(err)) {
                    const apiMessage = err.response?.data?.message;

                    setMessage(
                        typeof apiMessage === 'string'
                            ? apiMessage
                            : 'Verifikimi dështoi. Provo përsëri.'
                    );
                } else {
                    setMessage('Ndodhi një gabim gjatë verifikimit.');
                }

                setError(true);
            }
        };

        verify();

        return () => {
            cancelled = true;
        };
    }, [searchParams]);

    return (
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
            <h1 className="text-2xl font-bold text-slate-900">
                Verifikimi i email-it
            </h1>

            <p
                role="status"
                className={`mt-4 text-sm leading-6 ${error ? 'text-red-600' : 'text-slate-600'
                    }`}
            >
                {message}
            </p>

            {!error && message !== 'Duke verifikuar email-in...' && (
                <p className="mt-3 text-sm text-green-700">
                    Llogaria jote tani mund të përdoret.
                </p>
            )}

            <Link
                to="/login"
                className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
                Vazhdo te kyçja
            </Link>
        </div>
    );
}
