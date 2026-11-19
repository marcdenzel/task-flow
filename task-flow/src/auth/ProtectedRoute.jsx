import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';

import { isAuthenticated, onAuthChange } from './authStatus.js';

function ProtectedRoute() {
  const location = useLocation();
  // Re-check on auth changes so login/logout can redirect without a page reload.
  const [authenticated, setAuthenticated] = useState(() => isAuthenticated());

  useEffect(() => {
    const sync = () => setAuthenticated(isAuthenticated());
    sync();
    return onAuthChange(sync);
  }, []);

  if (!authenticated) {
    // Remember where the user was headed so the app can send them back after login.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
