import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  KeyRound,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Users,
} from "lucide-react";
import api from "../services/api";
import AuthContext from "../context/AuthContext";
import Cards, { type DashboardStat } from "../components/dashboard/Cards";
import DashBoardRecentUsers from "../components/dashboard/RecentUsers";
import PageHeader from "../components/ui/PageHeader";
import type { Permission, Role, User } from "../types/user";
import {
  getHeldPermissionKeys,
  permissionKey,
  roleLevel,
} from "../utils/rbac";

interface UsersResponse {
  success?: boolean;
  count?: number;
  users: User[];
}

interface RoleDistributionEntry {
  id: number;
  name: string;
  level: number;
  count: number;
}

const BAR_COLORS = [
  "var(--t-primary)",
  "var(--t-accent)",
  "var(--t-success)",
  "var(--t-info)",
  "var(--t-warning)",
];

function deriveRolesFromUsers(users: User[]): Role[] {
  const roleMap = new Map<number, Role>();
  users.forEach((user) => {
    (user.roles ?? []).forEach((role) => {
      if (!roleMap.has(role.id)) roleMap.set(role.id, role);
    });
  });
  return Array.from(roleMap.values());
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message || fallback;
  }
  return err instanceof Error ? err.message : fallback;
}

async function fetchDashboardData(
  canReadRoles: boolean,
): Promise<{ users: User[]; roles: Role[] }> {
  const usersResponse = await api.get<UsersResponse>("/api/users");
  const loadedUsers = usersResponse.data.users ?? [];

  if (!canReadRoles) {
    return { users: loadedUsers, roles: deriveRolesFromUsers(loadedUsers) };
  }

  try {
    const rolesResponse = await api.get<{ roles?: Role[] }>("/api/roles");
    const loadedRoles = rolesResponse.data.roles ?? [];
    return {
      users: loadedUsers,
      roles:
        loadedRoles.length > 0
          ? loadedRoles
          : deriveRolesFromUsers(loadedUsers),
    };
  } catch {
    return { users: loadedUsers, roles: deriveRolesFromUsers(loadedUsers) };
  }
}

function DashBoard() {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error("DashBoard must be used within AuthProvider.");
  }

  const actor = auth.user;
  const heldPermissions = useMemo(
    () => getHeldPermissionKeys(actor),
    [actor],
  );
  const canReadUsers = heldPermissions.has("read:users");
  const canReadRoles = heldPermissions.has("read:roles");

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(canReadUsers);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canReadUsers) return;

    let cancelled = false;

    fetchDashboardData(canReadRoles)
      .then((data) => {
        if (cancelled) return;
        setUsers(data.users);
        setRoles(data.roles);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          getErrorMessage(err, "Unable to load the dashboard right now."),
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [canReadRoles, canReadUsers]);

  const reloadDashboard = async () => {
    if (!canReadUsers) return;

    setLoading(true);
    setError(null);

    try {
      const data = await fetchDashboardData(canReadRoles);
      setUsers(data.users);
      setRoles(data.roles);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Unable to load the dashboard right now."));
    } finally {
      setLoading(false);
    }
  };

  const roleList = useMemo(() => {
    if (roles.length > 0) return roles;
    if (canReadUsers) return deriveRolesFromUsers(users);
    return actor?.roles ?? [];
  }, [actor, canReadUsers, roles, users]);

  const permissionMap = useMemo(() => {
    const collected = new Map<string, Permission>();
    const collect = (items: Role[] | undefined) => {
      (items ?? []).forEach((role) => {
        (role.permissions ?? []).forEach((permission) => {
          const key = permissionKey(permission);
          if (!collected.has(key)) collected.set(key, permission);
        });
      });
    };
    collect(roleList);
    users.forEach((user) => collect(user.roles));
    return collected;
  }, [roleList, users]);

  const totalUsers = users.length;
  const activeUsers = users.filter((user) => user.isActive).length;
  const activePercent =
    totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0;
  const permissionCount = permissionMap.size;

  const stats: DashboardStat[] = [
    {
      label: "Total users",
      value: totalUsers,
      hint:
        totalUsers === 0
          ? "No accounts in the workspace yet"
          : `${activeUsers} active ${
              activeUsers === 1 ? "account" : "accounts"
            }`,
      icon: Users,
      tone: "primary",
    },
    {
      label: "Active accounts",
      value: activeUsers,
      hint:
        totalUsers === 0
          ? "Invite people to get started"
          : `${activePercent}% of all accounts are active`,
      icon: CheckCircle2,
      tone: "success",
    },
    {
      label: "Roles",
      value: roleList.length,
      hint: "Access tiers configured",
      icon: ShieldCheck,
      tone: "accent",
    },
    {
      label: "Permissions",
      value: permissionCount,
      hint: "Distinct permissions in play",
      icon: KeyRound,
      tone: "info",
    },
  ];

  const recentUsers = useMemo(
    () =>
      [...users]
        .sort((a, b) => {
          const first = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const second = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return second - first;
        })
        .slice(0, 8),
    [users],
  );

  const roleDistribution: RoleDistributionEntry[] = useMemo(() => {
    const counts = new Map<number, RoleDistributionEntry>();

    roleList.forEach((role) => {
      counts.set(role.id, {
        id: role.id,
        name: role.name,
        level: roleLevel(role),
        count: 0,
      });
    });

    users.forEach((user) => {
      const seen = new Set<number>();
      (user.roles ?? []).forEach((role) => {
        if (seen.has(role.id)) return;
        seen.add(role.id);

        const existing = counts.get(role.id);
        if (existing) {
          existing.count += 1;
        } else {
          counts.set(role.id, {
            id: role.id,
            name: role.name,
            level: roleLevel(role),
            count: 1,
          });
        }
      });
    });

    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 5);
  }, [roleList, users]);

  const displayName =
    auth.user?.fullName || auth.user?.username || "there";
  const firstName = displayName.split(" ")[0];

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title={
          <>
            Welcome back,{" "}
            <em className="font-normal italic text-primary">{firstName}</em>
          </>
        }
        description="A clear view of the people, roles, and permissions shaping your workspace."
        actions={
          <>
            {auth.user?.id != null && (
              <Link
                to={`/user/${auth.user.id}`}
                className="btn btn-secondary"
              >
                My profile
              </Link>
            )}
            {canReadUsers && (
              <Link to="/users" className="btn btn-primary">
                Manage users
                <ArrowUpRight aria-hidden="true" />
              </Link>
            )}
          </>
        }
      />

      {!canReadUsers ? (
        <section className="app-card animate-rise mx-auto max-w-2xl px-6 py-12 text-center">
          <span className="icon-tile tone-accent mx-auto">
            <LockKeyhole aria-hidden="true" />
          </span>
          <p className="eyebrow mt-5 justify-center">Limited overview</p>
          <h2 className="section-title mt-3 text-3xl leading-tight">
            Your workspace view is scoped
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            Your current roles don&apos;t include permission to view the user
            directory. You can still explore the roles and permissions assigned
            to you.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link to="/roles" className="btn btn-primary">
              View my roles
            </Link>
            <Link to="/permission" className="btn btn-secondary">
              View my permissions
            </Link>
          </div>
        </section>
      ) : (
        <>
          {error && (
            <div
              role="alert"
              className="alert alert-danger mb-6 flex-col sm:flex-row sm:items-center"
            >
              <AlertCircle aria-hidden="true" />
              <div className="flex-1">
                <p className="font-semibold">
                  We couldn&apos;t refresh your overview
                </p>
                <p className="mt-0.5 opacity-90">{error}</p>
              </div>
              <button
                type="button"
                onClick={() => void reloadDashboard()}
                disabled={loading}
                className="btn btn-secondary btn-sm"
              >
                {loading && <Loader2 className="spinner" aria-hidden="true" />}
                Retry
              </button>
            </div>
          )}

          <Cards stats={stats} loading={loading} />

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div
          className="animate-rise xl:col-span-2"
          style={{ animationDelay: "180ms" }}
        >
          <DashBoardRecentUsers users={recentUsers} loading={loading} />
        </div>

        <div className="space-y-6">
          <section
            className="app-card animate-rise p-5 sm:p-6"
            style={{ animationDelay: "240ms" }}
            aria-label="Role distribution"
          >
            <p className="eyebrow">Access mix</p>
            <h2 className="section-title mt-1.5 text-[1.6rem]">
              Role distribution
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              How access is spread across your team.
            </p>

            {loading ? (
              <div className="mt-6 space-y-5">
                {[0, 1, 2, 3].map((row) => (
                  <div key={row}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="skeleton h-3.5 w-24" />
                      <span className="skeleton h-3 w-20" />
                    </div>
                    <span className="skeleton mt-3 block h-2 w-full" />
                  </div>
                ))}
              </div>
            ) : roleDistribution.length === 0 ? (
              <p className="soft-box mt-6 px-4 py-5 text-sm text-muted">
                No roles to summarize yet.
              </p>
            ) : (
              <ul className="mt-6 space-y-4">
                {roleDistribution.map((role, index) => {
                  const percent =
                    totalUsers > 0
                      ? Math.round((role.count / totalUsers) * 100)
                      : 0;
                  const barWidth =
                    role.count > 0 ? Math.max(percent, 6) : 0;

                  return (
                    <li key={role.id}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate font-semibold text-ink">
                            {role.name}
                          </span>
                          <span className="text-xs text-muted">
                            L{role.level}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-muted">
                          {role.count}{" "}
                          {role.count === 1 ? "member" : "members"} · {percent}%
                        </span>
                      </div>
                      <div
                        className="mt-2 h-2 overflow-hidden rounded-full"
                        style={{ background: "var(--t-surface-3)" }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${barWidth}%`,
                            background:
                              BAR_COLORS[index % BAR_COLORS.length],
                          }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section
            className="app-card animate-rise p-3 sm:p-4"
            style={{ animationDelay: "300ms" }}
            aria-label="Shortcuts"
          >
            <p className="px-2 pb-2 pt-1 text-[0.64rem] font-bold uppercase tracking-[0.18em] text-muted">
              Shortcuts
            </p>
            <div className="space-y-1">
              <Link to="/users" className="quick-link">
                <span className="icon-tile">
                  <Users aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">
                    User directory
                  </span>
                  <span className="block text-xs text-muted">
                    Browse the directory
                  </span>
                </span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
              </Link>

              <Link to="/roles" className="quick-link">
                <span className="icon-tile tone-accent">
                  <ShieldCheck aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">
                    Roles
                  </span>
                  <span className="block text-xs text-muted">
                    Review access levels
                  </span>
                </span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
              </Link>

              <Link to="/permission" className="quick-link">
                <span className="icon-tile tone-info">
                  <KeyRound aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">
                    Permissions
                  </span>
                  <span className="block text-xs text-muted">
                    See role capabilities
                  </span>
                </span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </section>
          </div>
          </div>
        </>
      )}
    </div>
  );
}

export default DashBoard;
