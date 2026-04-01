import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import socketService from '../services/socket';

const AuthContext = createContext(null);

const AUTH_DEBUG_KEY = 'auth-debug-logs';

function addAuthLog(message, data = null) {
  const timestamp = new Date().toISOString();
  const entry = {
    timestamp,
    message,
    data
  };

  // Console log
  if (data !== null && data !== undefined) {
    console.log(`[AUTH ${timestamp}] ${message}`, data);
  } else {
    console.log(`[AUTH ${timestamp}] ${message}`);
  }

  // Persist logs in sessionStorage so they survive refresh
  try {
    const existing = JSON.parse(sessionStorage.getItem(AUTH_DEBUG_KEY) || '[]');
    existing.push(entry);

    // keep last 100 logs
    const trimmed = existing.slice(-100);
    sessionStorage.setItem(AUTH_DEBUG_KEY, JSON.stringify(trimmed));
  } catch (err) {
    console.error('Failed to store auth debug log:', err);
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    try {
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (e) {
      console.error('Failed to parse stored user:', e);
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    addAuthLog('AuthProvider mounted');
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkAuth = async () => {
    addAuthLog('checkAuth() started');

    try {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      addAuthLog('Stored auth data read', {
        hasToken: !!storedToken,
        hasUser: !!storedUser,
        tokenPreview: storedToken ? `${storedToken.slice(0, 12)}...` : null,
        storedUserRaw: storedUser
      });

      if (storedToken && storedUser) {
        let parsedUser = null;

        try {
          parsedUser = JSON.parse(storedUser);
        } catch (parseErr) {
          addAuthLog('Failed to parse stored user JSON', { parseErr: parseErr.message });
          throw parseErr;
        }

        setToken(storedToken);
        setUser(parsedUser);

        addAuthLog('Auth restored successfully', {
          userId: parsedUser?.id,
          email: parsedUser?.email,
          role: parsedUser?.role
        });

        try {
          socketService.connect(storedToken);
          addAuthLog('Socket connect requested from checkAuth()');
        } catch (socketErr) {
          addAuthLog('Socket connect failed during checkAuth()', {
            error: socketErr.message
          });
        }
      } else {
        addAuthLog('No stored auth found, clearing local state');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
      }
    } catch (error) {
      addAuthLog('checkAuth() failed', {
        error: error.message,
        stack: error.stack
      });

      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
      addAuthLog('checkAuth() finished');
    }
  };

  const login = async (email, password) => {
    addAuthLog('login() called', {
      email,
      passwordLength: password?.length || 0
    });

    try {
      addAuthLog('Sending login request to backend...', {
        url: '/auth/login',
        email
      });

      const response = await api.post('/auth/login', { email, password });

      addAuthLog('Login response received', {
        status: response.status,
        dataKeys: Object.keys(response.data || {}),
        rawData: response.data
      });

      const { token: newToken, user: userData } = response.data || {};

      if (!newToken || !userData) {
        addAuthLog('Invalid login response format', response.data);
        throw new Error('Invalid login response from server');
      }

      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));

      setToken(newToken);
      setUser(userData);

      addAuthLog('Auth stored in localStorage', {
        userId: userData.id,
        email: userData.email,
        role: userData.role
      });

      try {
        socketService.connect(newToken);
        addAuthLog('Socket connect requested after login');
      } catch (socketErr) {
        addAuthLog('Socket connect failed after login', {
          error: socketErr.message
        });
      }

      addAuthLog('login() success');

      return {
        success: true,
        user: userData,
        token: newToken
      };
    } catch (error) {
      const backendError = error.response?.data;

      addAuthLog('login() failed', {
        message: error.message,
        status: error.response?.status,
        backendError,
        stack: error.stack
      });

      const err = new Error(backendError?.error || error.message || 'Login failed');
      err.response = error.response;
      err.backendError = backendError;
      throw err;
    }
  };

  const register = async (fullName, email, password) => {
    addAuthLog('register() called', {
      fullName,
      email,
      passwordLength: password?.length || 0
    });

    try {
      const response = await api.post('/auth/register', {
        fullName,
        email,
        password
      });

      addAuthLog('register() success', {
        status: response.status,
        data: response.data
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      const backendError = error.response?.data;

      addAuthLog('register() failed', {
        message: error.message,
        status: error.response?.status,
        backendError,
        stack: error.stack
      });

      const err = new Error(backendError?.error || error.message || 'Registration failed');
      err.response = error.response;
      err.backendError = backendError;
      throw err;
    }
  };

  const logout = () => {
    addAuthLog('logout() called', {
      currentUser: user?.email || null
    });

    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);

    try {
      socketService.disconnect();
      addAuthLog('Socket disconnected on logout');
    } catch (socketErr) {
      addAuthLog('Socket disconnect failed on logout', {
        error: socketErr.message
      });
    }

    navigate('/login', { replace: true });
    addAuthLog('Navigated to /login after logout');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!token && !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export function getAuthDebugLogs() {
  try {
    return JSON.parse(sessionStorage.getItem(AUTH_DEBUG_KEY) || '[]');
  } catch {
    return [];
  }
}

export function clearAuthDebugLogs() {
  sessionStorage.removeItem(AUTH_DEBUG_KEY);
}