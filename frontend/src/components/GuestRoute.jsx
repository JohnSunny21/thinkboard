import { Navigate } from "react-router";

import { useAuth } from "../context/AuthContext";
import FullPageLoader from "./FullPageLoader";
import AuthCheckError from "./AuthCheckError";

const GuestRoute = ({ children }) => {
  const { user, loading, authError, retryAuthCheck } = useAuth();

  if (loading) {
    return <FullPageLoader message="Checking your session..." />;
  }

  if (authError) {
    return <AuthCheckError onRetry={retryAuthCheck} />;
  }

  // Already authenticated users should go to the homepage.
  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default GuestRoute;
