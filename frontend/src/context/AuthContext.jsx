import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../lib/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Verify whether the browser already has a valid authentication cookie.
  const checkSession = useCallback(async () => {
    setLoading(true);
    setAuthError(null);

    try {
      const response = await api.get("/auth/me");

      setUser(response.data.user);
    } catch (error) {
      if (error.response?.status === 401) {
        // A 401 means the user is not authenticated.
        setUser(null);
        setAuthError(null);
      } else {
        // Network failures and server errors are not the same as logout.
        setUser(null);
        setAuthError("Unable to verify your session. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Check the existing session when the application starts.
  useEffect(() => {
    checkSession();

    // Listen for invalid or expired sessions reported by Axios.
    const handleUnauthorized = () => {
      setUser(null);
      setAuthError(null);
      setLoading(false);
    };

    window.addEventListener("thinkboard:unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener("thinkboard:unauthorized", handleUnauthorized);
    };
  }, [checkSession]);

  // REGISTER
  const register = async (email, password) => {
    const response = await api.post("/auth/register", {
      email,
      password,
    });

    setUser(response.data.user);
    setAuthError(null);

    return response.data;
  };

  // LOGIN
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    setUser(response.data.user);
    setAuthError(null);

    return response.data;
  };

  // LOGOUT
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      // Clear the frontend state even if the session has already expired.
      // clearing the authentication state even if the cookie has already expired or the request fails.
      setUser(null);
      setAuthError(null);
    }
  };

  const value = {
    user,
    loading,
    authError,
    register,
    login,
    logout,
    retryAuthCheck: checkSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custome hook to access authentication state from any component.

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
};

/**
 *
 * Without context, you might need to pass the logged-in user through multiple component props:
 *
 * <App user={user}>
 *  <Navbar user={user} />
 *  <HomePage user={user} />
 * </App>
 *
 * This is prop drilling.
 * With React Context, any component inside AuthProvider can access the user using:
 * const { user } = useAuth();
 *
 * and also
 * React state disappers when the browser refreshes.
 * The JWT cookie, however, remains in the browser until it expires or is cleared.
 * When the application starts, /auth/me asks the backend to verity the cookie
 * and return the current user. That restores the logged in state without storing the JWT in localStorage.
 *
 * and the loading state is used here ,
 * when the application first renders, we don't yet know whether the user has a valid session.
 * without loading, the protected route might redirect to login before /auth/me has finished checking the cookie.
 *
 * we'll use this state in the protected route.
 */
