import { FolderKanban, LayoutDashboard, LogOut, Plus, Users } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <FolderKanban size={24} />
          <span>Task Manager</span>
        </div>
        <nav>
          <NavLink to="/">
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
          <NavLink to="/projects">
            <Users size={18} />
            Projects
          </NavLink>
          {user?.role === "Admin" && (
            <NavLink to="/projects/new">
              <Plus size={18} />
              New Project
            </NavLink>
          )}
        </nav>
        <div className="profile">
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>
          <button className="icon-button" onClick={handleLogout} title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
