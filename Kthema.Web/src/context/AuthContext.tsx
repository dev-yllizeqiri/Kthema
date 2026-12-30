import { createContext, useContext, useState } from 'react';
import type { User } from '../types';

type Role = User['role'];

interface AuthContextValue {
  user: User | null;
  loginAsRole: (role: Role, email?: string) => void;
  loginWithToken: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_USERS: Record<Role, User> = {
  USER: {
    id: 'u-1',
    fullName: 'Përdorues Testues',
    email: 'user@kthema.al',
    role: 'USER',
  },
  ORG_STAFF: {
    id: 'o-1',
    fullName: 'Stafi i Organizatës',
    email: 'organizat@kthema.al',
    role: 'ORG_STAFF',
    organizationId: 'org-1',
  },
  ADMIN: {
    id: 'a-1',
    fullName: 'Administrator (Kthema)',
    email: 'admin@kthema.al',
    role: 'ADMIN',
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('kthema_user');
    return saved ? (JSON.parse(saved) as User) : null;
  });

  const loginAsRole = (role: Role, email?: string) => {
    const demoUser: User = {
      ...DEMO_USERS[role],
      email: email?.trim() || DEMO_USERS[role].email,
    };
    localStorage.setItem('kthema_user', JSON.stringify(demoUser));
    setUser(demoUser);
  };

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
    <AuthContext.Provider value={{ user, loginAsRole, loginWithToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth duhet të përdoret brenda AuthProvider');
  return ctx;
}