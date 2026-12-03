import { createContext, useContext, useEffect, useState } from "react";

import api from "../lib/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ask the backend whether the browser already has a valid session.
  // This allows a page refresh without logging the user out.
  useEffect(() => {
    let isMounted = true;

    const loadCurrentUser = async () => {
      try {
        const response = await api.get("/auth/me");

        if (isMounted) {
          setUser(response.data.user);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCurrentUser();

    // Clear local authentication state when Axios reports
    // that a protected request has an invalid or expired session.

    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener("thinkboard:unauthorized", handleUnauthorized);

    return () => {
      isMounted = false;

      window.removeEventListener("thinkboard:unauthorized", handleUnauthorized);
    };
  }, []);

  // REGISTER
  const register = async (email, password) => {
    const response = await api.post("/auth/register", {
      email,
      password,
    });

    setUser(response.data.user);

    return response.data;
  };

  // LOGIN
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    setUser(response.data.user);

    return response.data;
  };

  // LOGOUT
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      // Clear the frontend state even if the session has already expired.
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    register,
    login,
    logout,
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
