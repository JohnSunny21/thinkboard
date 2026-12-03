import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";


const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();


    // Wait until the backend session check is complete.

    if(loading){
        return (
            <div 
            className="min-h-screen flex items-center justify-center"
            role="status"
            >
                <span className="loading loading-spinner loading-lg text-primary" />
                <span className="sr-only">Checking your session...</span>
            </div>
        );
    }


    // If there is no authenticated user, redirect to login.
    if(!user){
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;

/**
 * 
 * <Navigate to="/login" replace />
 * This performs a redirect declaratively.
 * 
 * replace replaces the current history entry instead of adding another one. it prevents the user from pressing Back and returning to a protected page they are not allowed to access.
 */