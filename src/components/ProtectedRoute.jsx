import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../utils/storage";

function ProtectedRoute({ children, allowedRole }) {
  const user = getCurrentUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === "staff" ? "/staff" : "/customer"}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;