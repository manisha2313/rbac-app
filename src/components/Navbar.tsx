import { useContext } from "react";
import { useLocation, useNavigate } from "react-router";
import { LogOut, Menu } from "lucide-react";
import AuthContext from "../context/AuthContext.tsx";
import { roleLevel } from "../utils/rbac";
import ThemeToggle from "./ThemeToggle";
import Avatar from "./ui/Avatar";

function getPageContext(pathname: string) {
  if (pathname === "/dashboard") {
    return { section: "Overview", title: "Dashboard" };
  }
  if (pathname === "/users") {
    return { section: "Directory", title: "Users" };
  }
  if (pathname.startsWith("/user/")) {
    return { section: "Directory", title: "User profile" };
  }
  if (pathname === "/roles") {
    return { section: "Access control", title: "Roles" };
  }
  if (pathname === "/permission") {
    return { section: "Access control", title: "Permissions" };
  }
  if (pathname === "/test") {
    return { section: "Security", title: "Output encoding" };
  }
  return { section: "Workspace", title: "Console" };
}

interface NavbarProps {
  onMenuClick: () => void;
}

function Navbar({ onMenuClick }: NavbarProps) {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error(
      "AuthContext is undefined. Make sure you are using the AuthProvider.",
    );
  }

  const navigate = useNavigate();
  const location = useLocation();
  const page = getPageContext(location.pathname);
  const displayName = auth.user?.fullName || auth.user?.username || "User";
  const topRole = [...(auth.user?.roles ?? [])].sort(
    (a, b) => roleLevel(b) - roleLevel(a),
  )[0];

  const logOut = () => {
    auth.clearAuth();
    navigate("/login");
  };

  return (
    <div className="flex h-[4.5rem] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="btn btn-ghost btn-icon lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p className="hidden text-[0.63rem] font-bold uppercase tracking-[0.2em] text-muted sm:block">
            {page.section}
          </p>
          <p className="font-display truncate text-[1.35rem] leading-tight text-ink">
            {page.title}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeToggle />

        <div
          className="hidden h-8 w-px sm:block"
          style={{ background: "var(--t-line)" }}
          aria-hidden="true"
        />

        <div className="hidden items-center gap-2.5 md:flex">
          <Avatar name={displayName} size="sm" />
          <div className="leading-tight">
            <p className="max-w-[9.5rem] truncate text-sm font-semibold text-ink">
              {displayName}
            </p>
            <p className="text-[0.68rem] font-medium text-muted">
              {topRole ? topRole.name : "Member"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logOut}
          className="btn btn-secondary btn-sm"
          title="Sign out"
        >
          <LogOut aria-hidden="true" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </div>
  );
}

export default Navbar;
