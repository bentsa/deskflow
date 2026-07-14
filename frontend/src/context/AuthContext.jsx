import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { loginRequest, registerRequest, logoutRequest, meRequest } from '../api/tickets';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true); // checking for an existing session cookie
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // On first load, ask the API who (if anyone) the access_token cookie belongs
  // to. This replaces reading a token out of localStorage - the cookie is
  // httpOnly, so the frontend never touches the token directly.
  useEffect(() => {
    meRequest()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setInitializing(false));
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError('');
    try {
      const data = await loginRequest(email, password);
      setUser(data.user);
      return true;
    } catch (err) {
      const message = err.response?.data?.message || 'Unable to log in. Please try again.';
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    setError('');
    try {
      const data = await registerRequest(name, email, password);
      setUser(data.user);
      return true;
    } catch (err) {
      const message = err.response?.data?.message || 'Unable to create account. Please try again.';
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Even if the server call fails, drop the client-side session state
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, initializing, login, register, logout, error, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
