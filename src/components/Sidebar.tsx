import { useContext } from "react";
import { Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  ShieldCheck,
  UserKey,
  UserShield,
  Users,
  X,
} from "lucide-react";
import rbcLogo from "../assets/rbc-logo.svg";
import AuthContext from "../context/AuthContext";
import { roleLevel } from "../utils/rbac";
import Avatar from "./ui/Avatar";

const links = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Users", path: "/users", icon: Users },
  { name: "Roles", path: "/roles", icon: UserKey },
  { name: "Permissions", path: "/permission", icon: UserShield },
];

interface SidebarProps {
  onNavigate?: () => void;
}

function Sidebar({ onNavigate }: SidebarProps) {
  const auth = useContext(AuthContext);
  const location = useLocation();
  const user = auth?.user;
  const displayName = user?.fullName || user?.username || "Signed in";
  const topRole = [...(user?.roles ?? [])].sort(
    (a, b) => roleLevel(b) - roleLevel(a),
  )[0];

  const isActive = (path: string) => {
    if (path === "/users") {
      return (
        location.pathname === "/users" || location.pathname.startsWith("/user/")
      );
    }
    return location.pathname === path;
  };

  return (
    <div className="flex h-full flex-col gap-6">
      <div className="flex items-center justify-between gap-2 px-1.5 pt-1">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-3"
          aria-label="RBC Access dashboard"
        >
          <span className="brand-mark">
            <img src={rbcLogo} alt="" />
          </span>
          <span className="min-w-0">
            <span className="font-display block truncate text-[1.5rem] leading-none">
              RBC <em className="font-normal italic">Access</em>
            </span>
            <span className="mt-1.5 block text-[0.6rem] font-bold uppercase tracking-[0.24em] text-side-muted">
              Access control
            </span>
          </span>
        </Link>

        <button
          type="button"
          onClick={onNavigate}
          aria-label="Close navigation menu"
          className="btn btn-ghost btn-sm btn-icon lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1" aria-label="Main navigation">
        <p className="nav-caption">Workspace</p>
        <ul className="mt-2.5 space-y-1.5">
          {links.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`side-link ${active ? "side-link-active" : ""}`}
                >
                  <span className="side-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <span>{item.name}</span>
                  {active && (
                    <span
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-current opacity-70"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="side-card">
        <div className="flex items-center gap-3">
          <Avatar name={displayName} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{displayName}</p>
            <p className="truncate text-[0.72rem] text-side-muted">
              {user?.email ?? "Active session"}
            </p>
          </div>
        </div>

        <div
          className="mt-3 flex items-center gap-2 pt-3 text-[0.72rem] font-medium text-side-muted"
          style={{ borderTop: "1px solid var(--t-side-line)" }}
        >
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0"
            style={{ color: "var(--t-side-active-ink)" }}
            aria-hidden="true"
          />
          <span className="truncate">
            {topRole
              ? `${topRole.name} · Level ${roleLevel(topRole)}`
              : "No role assigned"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
