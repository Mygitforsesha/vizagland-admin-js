import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  logout as performLogout,
  validateAuthSession,
} from '../services/authService';

const AuthContext = createContext(null);

function readSession() {
  const session = validateAuthSession();

  if (!session.isValid) {
    return { token: null, user: null };
  }

  return { token: session.token, user: session.user };
}

export function AuthProvider({ children }) {
  const initialSession = readSession();
  const [user, setUser] = useState(initialSession.user);
  const [token, setToken] = useState(initialSession.token);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const session = validateAuthSession();

    if (session.isValid) {
      setToken(session.token);
      setUser(session.user);
    } else {
      setToken(null);
      setUser(null);
    }

    setIsInitializing(false);
  }, []);

  const isAuthorized = Boolean(token && user);
  const isAuthenticated = isAuthorized;
  const isAdmin = user?.user_role === 'admin';

  const logout = useCallback(() => {
    performLogout();
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated,
      isAuthorized,
      isAdmin,
      isInitializing,
      logout,
    }),
    [user, token, isAuthenticated, isAuthorized, isAdmin, isInitializing, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}