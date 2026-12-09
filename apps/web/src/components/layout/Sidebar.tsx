import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  Workflow,
  Bot,
  BookOpen,
  Settings,
  LogOut,
  Zap,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";

const navigationItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Tasks",
    path: "/tasks",
    icon: CheckSquare,
  },
  {
    name: "Workflows",
    path: "/workflows",
    icon: Workflow,
  },
  {
    name: "AI Assistant",
    path: "/assistant",
    icon: Bot,
  },
  {
    name: "Knowledge Base",
    path: "/knowledge",
    icon: BookOpen,
  },
];

function Sidebar() {
  const { logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-800 bg-slate-900 p-5">
      <div className="mb-10 flex items-center gap-3">
        <div className="rounded-lg bg-blue-600 p-2">
          <Zap size={20} />
        </div>

        <span className="text-xl font-bold">FlowPilot</span>
      </div>

      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Workspace
      </p>

      <nav className="flex-1 space-y-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 pt-4">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `mb-2 flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${
              isActive
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`
          }
        >
          <Settings size={18} />
          Settings
        </NavLink>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;