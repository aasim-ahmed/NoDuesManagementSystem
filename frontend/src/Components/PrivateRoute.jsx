import { Navigate, useLocation } from "react-router-dom";
import { useSession, DASHBOARD_PATH } from "../lib/session";

export default function PrivateRoute({ children, allowedUserTypes = [] }) {
  const session = useSession();
  const location = useLocation();

  if (!session) {
    const role = allowedUserTypes.length === 1 ? `role=${allowedUserTypes[0]}&` : "";
    return <Navigate to={`/login?${role}next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  if (allowedUserTypes.length && !allowedUserTypes.includes(session.role)) {
    return <Navigate to={DASHBOARD_PATH[session.role]} replace />;
  }
  return children;
}
