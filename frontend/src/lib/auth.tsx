import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import { api, setToken, getToken, setBoutiqueId } from './api';
import type { User, BoutiqueWithPivot } from './types';

interface AuthCtx {
  user: User | null;
  loading: boolean;
  boutique: BoutiqueWithPivot | null;
  role: string | null;
  isGerant: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  switchBoutique: (b: BoutiqueWithPivot) => void;
}

const AuthContext = createContext<AuthCtx>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [boutique, setBoutique] = useState<BoutiqueWithPivot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (getToken()) {
      api<User>('me')
        .then((u) => {
          setUser(u);
          if (u.boutiques.length > 0) {
            const savedId = localStorage.getItem('boutique_id');
            const b = u.boutiques.find((b) => b.id === savedId) || u.boutiques[0];
            setBoutique(b);
            setBoutiqueId(b.id);
          }
        })
        .catch(() => setToken(null))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api<{ token: string; user: User }>('login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(res.token);
    setUser(res.user);
    if (res.user.boutiques.length > 0) {
      const b = res.user.boutiques[0];
      setBoutique(b);
      setBoutiqueId(b.id);
    }
  };

  const logout = async () => {
    await api('logout', { method: 'POST' }).catch(() => {});
    setToken(null);
    setBoutiqueId(null);
    setUser(null);
    setBoutique(null);
  };

  const switchBoutique = (b: BoutiqueWithPivot) => {
    setBoutique(b);
    setBoutiqueId(b.id);
  };

  const role = boutique?.pivot?.role ?? null;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        boutique,
        role,
        isGerant: role === 'gerant' || !!user?.is_admin,
        isAdmin: !!user?.is_admin,
        login,
        logout,
        switchBoutique,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
