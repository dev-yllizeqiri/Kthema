
import { createContext, useContext, useState } from 'react';
import type { User } from '../types';

interface AuthContextValue {
    user: User | null;
    loginWithToken: (token: string, user: User) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('kthema_user');
        return saved ? (JSON.parse(saved) as User) : null;
    });

    const loginWithToken = (token: string, nextUser: User) => {
        localStorage.setItem('kthema_token', token);
        localStorage.setItem('kthema_user', JSON.stringify(nextUser));
        setUser(nextUser);
    };

    const logout = () => {
        localStorage.removeItem('kthema_token');
        localStorage.removeItem('kthema_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loginWithToken, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth duhet të përdoret brenda AuthProvider');
    return ctx;
}
