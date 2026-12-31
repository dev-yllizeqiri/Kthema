
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    Search,
    PlusCircle,
    Building2,
    Shield,
    LogIn,
    LogOut,
    UserPlus,
    Menu,
    X,
    Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [hidden, setHidden] = useState(false);
    const lastScrollY = useRef(0);

    const canSeeOrg =
        user?.role === 'ORG_STAFF' || user?.role === 'ADMIN';

    useEffect(() => {
        lastScrollY.current = window.scrollY;

        const handleScroll = () => {
            const currentY = window.scrollY;
            const delta = currentY - lastScrollY.current;

            if (menuOpen || currentY <= 64) {
                setHidden(false);
            } else if (delta > 8) {
                setHidden(true);
            } else if (delta < -8) {
                setHidden(false);
            }

            lastScrollY.current = currentY;
        };

        window.addEventListener('scroll', handleScroll, {
            passive: true,
        });

        return () =>
            window.removeEventListener('scroll', handleScroll);
    }, [menuOpen]);

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
            isActive
                ? 'bg-gradient-to-r from-blue-600/12 to-indigo-600/12 text-blue-700 ring-1 ring-blue-600/20'
                : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900'
        }`;

    const handleLogout = () => {
        setMenuOpen(false);
        logout();
        navigate('/login');
    };

    const closeMenu = () => setMenuOpen(false);

    return (
        <header
            className={`glass-panel sticky top-0 z-30 border-b border-slate-200/80 shadow-xs transition-transform duration-300 ease-out ${
                hidden ? '-translate-y-full' : 'translate-y-0'
            }`}
        >
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="group flex shrink-0 items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25 transition-transform duration-200 group-hover:scale-105">
                        K
                    </span>

                    <span className="flex items-center gap-1">
                        Kthema
                        <Sparkles className="h-3.5 w-3.5 text-blue-500 opacity-80" />
                    </span>
                </Link>

                {/* DESKTOP NAVIGATION */}
                <nav className="hidden items-center gap-1 md:flex">
                    <NavLink to="/" end className={linkClass}>
                        <Search className="h-4 w-4" />
                        Shfleto
                    </NavLink>

                    <NavLink to="/publish" className={linkClass}>
                        <PlusCircle className="h-4 w-4" />
                        Publiko
                    </NavLink>

                    {canSeeOrg && (
                        <NavLink
                            to="/org/dashboard"
                            className={linkClass}
                        >
                            <Building2 className="h-4 w-4" />
                            Organizata
                        </NavLink>
                    )}

                    {user?.role === 'ADMIN' && (
                        <NavLink to="/admin" className={linkClass}>
                            <Shield className="h-4 w-4" />
                            Admin
                        </NavLink>
                    )}
                </nav>

                {/* DESKTOP AUTHENTICATION */}
                <div className="hidden items-center gap-3 md:flex">
                    {user ? (
                        <>
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                                {user.role}
                            </span>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50"
                            >
                                <LogOut className="h-4 w-4" />
                                Dil
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                                <LogIn className="h-4 w-4" />
                                Kyçu
                            </Link>

                            <Link
                                to="/register"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5"
                            >
                                <UserPlus className="h-4 w-4" />
                                Regjistrohu
                            </Link>
                        </>
                    )}
                </div>

                {/* MOBILE MENU BUTTON */}
                <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-label={
                        menuOpen ? 'Mbyll menynë' : 'Hap menynë'
                    }
                    aria-expanded={menuOpen}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
                >
                    {menuOpen ? (
                        <X className="h-5 w-5" />
                    ) : (
                        <Menu className="h-5 w-5" />
                    )}
                </button>
            </div>

            {/* MOBILE NAVIGATION */}
            {menuOpen && (
                <div className="animate-fade-up border-t border-slate-200/80 bg-white/95 px-4 py-4 backdrop-blur md:hidden">
                    <nav className="flex flex-col gap-1">
                        <NavLink
                            to="/"
                            end
                            className={linkClass}
                            onClick={closeMenu}
                        >
                            <Search className="h-4 w-4" />
                            Shfleto
                        </NavLink>

                        <NavLink
                            to="/publish"
                            className={linkClass}
                            onClick={closeMenu}
                        >
                            <PlusCircle className="h-4 w-4" />
                            Publiko
                        </NavLink>

                        {canSeeOrg && (
                            <NavLink
                                to="/org/dashboard"
                                className={linkClass}
                                onClick={closeMenu}
                            >
                                <Building2 className="h-4 w-4" />
                                Organizata
                            </NavLink>
                        )}

                        {user?.role === 'ADMIN' && (
                            <NavLink
                                to="/admin"
                                className={linkClass}
                                onClick={closeMenu}
                            >
                                <Shield className="h-4 w-4" />
                                Admin
                            </NavLink>
                        )}
                    </nav>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                        {user ? (
                            <>
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                                    {user.role}
                                </span>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    <LogOut className="h-4 w-4" />
                                    Dil
                                </button>
                            </>
                        ) : (
                            <div className="flex w-full flex-col gap-2">
                                <Link
                                    to="/login"
                                    onClick={closeMenu}
                                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700"
                                >
                                    <LogIn className="h-4 w-4" />
                                    Kyçu
                                </Link>

                                <Link
                                    to="/register"
                                    onClick={closeMenu}
                                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-medium text-white"
                                >
                                    <UserPlus className="h-4 w-4" />
                                    Regjistrohu
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
