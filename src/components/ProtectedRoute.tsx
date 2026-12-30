import Authcontext from "../context/AuthContext";
import { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router";

function ProtectedRoute() {
  const auth = useContext(Authcontext);
  const location = useLocation();
  if (!auth) {
    throw new Error("ProtectedRoute must be used within AuthProvider.");
  }
  if (auth.loading) {
    return <div>Loading...</div>;
  }
  if (!auth.isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
}

export default ProtectedRoute;
