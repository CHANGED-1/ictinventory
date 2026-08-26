import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard, Boxes, Users2, ArrowLeftRight, Wrench, ClipboardCheck,
  ShieldAlert, Truck, MapPin, Building2, FileBarChart, Settings, LogOut, Tag,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import clsx from "clsx";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/assets", label: "Assets", icon: Boxes },
  { to: "/assignments", label: "Assignments", icon: Users2 },
  { to: "/transfers", label: "Transfers", icon: ArrowLeftRight },
  { to: "/maintenance", label: "Maintenance", icon: Wrench },
  { to: "/audits", label: "Audits", icon: ClipboardCheck },
  { to: "/disposals", label: "Disposals", icon: ShieldAlert },
  { to: "/reports", label: "Reports", icon: FileBarChart },
];

const SETTINGS_NAV = [
  { to: "/settings/categories", label: "Categories", icon: Boxes },
  { to: "/settings/suppliers", label: "Suppliers", icon: Truck },
  { to: "/settings/locations", label: "Locations", icon: MapPin },
  { to: "/settings/departments", label: "Departments", icon: Building2 },
  { to: "/settings/users", label: "Users & Roles", icon: Settings },
];

export function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 shrink-0 bg-ink-900 text-paper-100 flex flex-col">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-ink-800">
          <span className="grid place-items-center h-8 w-8 rounded-md bg-brass-500 text-ink-950">
            <Tag size={16} strokeWidth={2.5} />
          </span>
          <div className="leading-tight">
            <p className="font-display font-semibold text-sm text-white">ICT Asset Registry</p>
            <p className="text-[11px] text-ink-300">Lifecycle Management</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
                  isActive
                    ? "bg-ink-800 text-white font-medium"
                    : "text-ink-300 hover:bg-ink-800/60 hover:text-white"
                )
              }
            >
              <Icon size={17} strokeWidth={2} />
              {label}
            </NavLink>
          ))}

          <p className="px-3 pt-5 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-500">
            Settings
          </p>
          {SETTINGS_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
                  isActive
                    ? "bg-ink-800 text-white font-medium"
                    : "text-ink-300 hover:bg-ink-800/60 hover:text-white"
                )
              }
            >
              <Icon size={17} strokeWidth={2} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-ink-800">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="h-8 w-8 rounded-full bg-brass-500/20 text-brass-300 grid place-items-center text-xs font-semibold font-display">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <div className="leading-tight min-w-0">
              <p className="text-sm text-white truncate">{user?.full_name || user?.username}</p>
              <p className="text-[11px] text-ink-300 truncate">{user?.role_name || "—"}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-xs text-ink-300 hover:text-white w-full px-1 py-1"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 bg-paper-50">
        <Outlet />
      </main>
    </div>
  );
}
