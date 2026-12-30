import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { getUser } from "../services/userService.ts";
import type { Permission, User } from "../types/user";
import { permissionKey, roleLevel } from "../utils/rbac";
import Avatar from "../components/ui/Avatar";

function formatDate(value?: string | null): string {
  if (!value) return "Never";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function UserDetails() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) {
        setError("User ID is missing");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await getUser(id);
        setUser(response);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch user");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <span className="skeleton block h-8 w-32" />
        <div className="app-card overflow-hidden">
          <div className="profile-banner opacity-60" />
          <div className="px-5 pb-8 sm:px-8">
            <div className="-mt-12 flex items-end gap-4">
              <span className="skeleton h-20 w-20 shrink-0" />
              <div className="space-y-2 pb-1">
                <span className="skeleton block h-6 w-44" />
                <span className="skeleton block h-3.5 w-56 max-w-[60vw]" />
              </div>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((tile) => (
                <span key={tile} className="soft-box block h-16" />
              ))}
            </div>
          </div>
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="app-card h-56" />
          <div className="app-card h-56" />
        </div>
        <span className="sr-only" role="status">
          Loading user profile...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Link to="/users" className="btn btn-ghost btn-sm -ml-2 mb-4">
          <ArrowLeft aria-hidden="true" />
          Back to users
        </Link>
        <div className="app-card animate-rise mx-auto max-w-xl px-6 py-12 text-center">
          <span className="icon-tile tone-danger mx-auto">
            <AlertCircle aria-hidden="true" />
          </span>
          <h1 className="section-title mt-4 text-3xl">
            We couldn&apos;t load this profile
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{error}</p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn btn-primary"
            >
              Try again
            </button>
            <Link to="/users" className="btn btn-secondary">
              Back to users
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <Link to="/users" className="btn btn-ghost btn-sm -ml-2 mb-4">
          <ArrowLeft aria-hidden="true" />
          Back to users
        </Link>
        <div className="app-card animate-rise mx-auto max-w-xl px-6 py-12 text-center">
          <span className="icon-tile tone-info mx-auto">
            <UserRound aria-hidden="true" />
          </span>
          <h1 className="section-title mt-4 text-3xl">Profile unavailable</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            We couldn&apos;t find a user with that ID.
          </p>
          <Link to="/users" className="btn btn-primary mt-6">
            Back to users
          </Link>
        </div>
      </div>
    );
  }

  const roles = user.roles ?? [];
  const permissionMap = new Map<string, Permission>();
  roles.forEach((role) => {
    (role.permissions ?? []).forEach((permission) => {
      const key = permissionKey(permission);
      if (!permissionMap.has(key)) permissionMap.set(key, permission);
    });
  });
  const allPermissions = Array.from(permissionMap.values());
  const displayName = user.fullName || user.username;

  return (
    <div>
      <Link to="/users" className="btn btn-ghost btn-sm -ml-2 mb-4">
        <ArrowLeft aria-hidden="true" />
        Back to users
      </Link>

      <section className="app-card animate-rise overflow-hidden">
        <div className="profile-banner" aria-hidden="true" />
        <div className="relative z-10 px-5 pb-6 pt-3 sm:px-8 sm:pb-8 sm:pt-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
              <div
                className="-mt-10 w-fit shrink-0 rounded-full p-1.5 shadow-lg sm:-mt-12"
                style={{ background: "var(--t-surface-solid)" }}
              >
                <Avatar name={displayName} size="xl" />
              </div>
              <div className="min-w-0 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="page-title text-3xl leading-tight sm:text-4xl">
                    {displayName}
                  </h1>
                  <span
                    className={`badge ${
                      user.isActive ? "badge-success" : "badge-neutral"
                    }`}
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm text-muted">
                  @{user.username} · {user.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pb-1">
              <span className="badge badge-primary">
                <ShieldCheck aria-hidden="true" />
                {roles.length} {roles.length === 1 ? "role" : "roles"}
              </span>
              <span className="badge badge-accent">
                <KeyRound aria-hidden="true" />
                {allPermissions.length}{" "}
                {allPermissions.length === 1 ? "permission" : "permissions"}
              </span>
            </div>
          </div>

          <dl className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="soft-box px-4 py-3">
              <dt className="flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-muted">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email
              </dt>
              <dd className="mt-1.5 truncate text-sm font-semibold text-ink">
                {user.email}
              </dd>
            </div>

            <div className="soft-box px-4 py-3">
              <dt className="flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-muted">
                <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                Username
              </dt>
              <dd className="mt-1.5 truncate text-sm font-semibold text-ink">
                @{user.username}
              </dd>
            </div>

            <div className="soft-box px-4 py-3">
              <dt className="flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-muted">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                Last login
              </dt>
              <dd className="mt-1.5 truncate text-sm font-semibold text-ink">
                {formatDate(user.lastLogin)}
              </dd>
            </div>

            <div className="soft-box px-4 py-3">
              <dt className="flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-muted">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {user.createdAt ? "Member since" : "User ID"}
              </dt>
              <dd className="mt-1.5 truncate text-sm font-semibold text-ink">
                {user.createdAt ? formatDate(user.createdAt) : `#${user.id}`}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section aria-label="Assigned roles">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Access</p>
              <h2 className="section-title mt-1.5 text-[1.65rem]">
                Assigned roles
              </h2>
            </div>
            <span className="badge badge-neutral">{roles.length}</span>
          </div>

          {roles.length > 0 ? (
            <div className="grid gap-4">
              {roles.map((role, index) => (
                <article
                  key={role.id}
                  className="app-card animate-rise flex h-full flex-col p-5"
                  style={{ animationDelay: `${120 + index * 60}ms` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="icon-tile">
                        <ShieldCheck aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="section-title truncate text-xl leading-tight">
                          {role.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-muted">
                          Role level {roleLevel(role)}
                        </p>
                      </div>
                    </div>
                    <span className="badge badge-primary shrink-0">
                      L{roleLevel(role)}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {role.description || "No description provided for this role."}
                  </p>

                  <div
                    className="mt-5 flex items-center gap-2 pt-3 text-xs font-medium text-muted"
                    style={{ borderTop: "1px solid var(--t-line)" }}
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    {role.permissions?.length ?? 0}{" "}
                    {(role.permissions?.length ?? 0) === 1
                      ? "permission"
                      : "permissions"}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="app-card px-6 py-10 text-center">
              <span className="icon-tile tone-accent mx-auto">
                <ShieldCheck aria-hidden="true" />
              </span>
              <h3 className="section-title mt-4 text-xl">No roles assigned</h3>
              <p className="mt-1.5 text-sm text-muted">
                This account doesn&apos;t have any roles yet.
              </p>
            </div>
          )}
        </section>

        <section aria-label="Permissions">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Capabilities</p>
              <h2 className="section-title mt-1.5 text-[1.65rem]">
                Permissions
              </h2>
            </div>
            <span className="badge badge-neutral">{allPermissions.length}</span>
          </div>

          <div className="app-card p-4 sm:p-5">
            {allPermissions.length > 0 ? (
              <ul className="space-y-2.5">
                {allPermissions.map((permission, index) => (
                  <li
                    key={`${permission.action}:${permission.resource}:${
                      permission.id ?? index
                    }`}
                    className="soft-box flex items-start justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">
                        {permission.name}
                      </p>
                      {permission.description && (
                        <p className="mt-0.5 text-xs leading-relaxed text-muted">
                          {permission.description}
                        </p>
                      )}
                      <p className="mt-1 text-[0.68rem] font-medium capitalize text-muted">
                        {permission.resource}
                      </p>
                    </div>
                    <span className="badge badge-primary shrink-0 capitalize">
                      {permission.action}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-10 text-center">
                <span className="icon-tile tone-info mx-auto">
                  <KeyRound aria-hidden="true" />
                </span>
                <h3 className="section-title mt-4 text-xl">
                  No permissions yet
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Permissions appear here once this user is assigned a role.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default UserDetails;
