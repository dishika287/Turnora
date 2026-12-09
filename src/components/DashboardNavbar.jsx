import { Link, useNavigate } from "react-router-dom";
import { Clock, LogOut, Settings } from "lucide-react";
import { logoutUser, getCurrentUser } from "../utils/storage";

function DashboardNavbar() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const dashboardPath = user?.role === "staff" ? "/staff" : "/customer";
  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <nav className="dashboard-navbar">
      <Link to={dashboardPath} className="navbar-logo">
        <Clock size={24} />
        <span>Turnora</span>
      </Link>

      <div className="dashboard-nav-right">
        <span className="dashboard-user-name">{user?.name}</span>
        <button
          onClick={() => navigate("/settings")}
          className="settings-nav-button"
        >
          <Settings size={17} />
          Settings
        </button>
        <button onClick={handleLogout} className="logout-button">
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </nav>
  );
}

export default DashboardNavbar;
