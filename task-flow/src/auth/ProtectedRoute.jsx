import { Navigate, Outlet, useLocation } from "react-router";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

import { useAuth } from "./AuthContext.jsx";
import { effectivePrivileges } from "../utils/privileges.js";

/**
 * Route guard.
 *
 * `roles`   — any listed role grants access (OR).
 * `privileges` — any listed effective privilege grants access (OR).
 * When both are provided, access is granted if either matches.
 */
function ProtectedRoute({ roles, privileges, redirectTo = "/", children }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (status !== "authenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const granted = effectivePrivileges(user);

  const hasRoles = Boolean(roles?.length);
  const hasPrivileges = Boolean(privileges?.length);
  const roleOk = hasRoles && roles.includes(user.role);
  const privilegeOk =
    hasPrivileges && privileges.some((key) => Boolean(granted[key]));

  if (hasRoles || hasPrivileges) {
    const allowed = roleOk || privilegeOk;
    if (!allowed) return <Navigate to={redirectTo} replace />;
  }

  return children ?? <Outlet />;
}

export default ProtectedRoute;
