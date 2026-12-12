import { Navigate, useLocation } from "react-router";

import { useAuth } from "../context/AuthContext";
import FullPageLoader from "./FullPageLoader";
import AuthCheckError from "./AuthCheckError";

const ProtectedRoute = ({ children }) => {
  const { user, loading, authError, retryAuthCheck } = useAuth();

  const locaton = useLocation();

  // Wait until the backend session check is complete.

  if (loading) {
    return <FullPageLoader message="Checking your session..." />;
  }

  if (authError) {
    return <AuthCheckError onRetry={retryAuthCheck} />;
  }

  // If there is no authenticated user, redirect to login.
  if (!user) {
    return <Navigate to="/login" replace state={{ from: locaton}} />;
  }

  return children;
};

export default ProtectedRoute;

/**
 *
 * <Navigate to="/login" replace />
 * This performs a redirect declaratively.
 *
 * replace replaces the current history entry instead of adding another one. it prevents the user from pressing Back and returning to a protected page they are not allowed to access.
 */
