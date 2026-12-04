// components/ProtectedRoute.jsx
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { checkAuthStatus, getCachedUser } from "../utils/auth";

const ProtectedRoute = ({ children }) => {
  const [cachedUser] = useState(getCachedUser);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!cachedUser);

  useEffect(() => {
    let active = true;
    checkAuthStatus().then((user) => {
      if (!active) return;
      setIsAuthenticated(!!user);
      setAuthChecked(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!authChecked && !cachedUser) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-indigo-600 dark:border-[#a3e635] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (authChecked && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
