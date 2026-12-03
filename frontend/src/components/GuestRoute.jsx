import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  // Already authenticated users should go to the homepage.
  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default GuestRoute;
