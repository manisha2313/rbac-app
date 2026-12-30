import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, UserRound } from "lucide-react";
import type { User } from "../../types/user";
import { roleLevel } from "../../utils/rbac";
import Avatar from "../ui/Avatar";

interface RecentUsersProps {
  users: User[];
  loading?: boolean;
}

const skeletonRows = [0, 1, 2, 3];

function RecentUsers({ users, loading = false }: RecentUsersProps) {
  return (
    <section
      className="app-card flex h-full flex-col overflow-hidden"
      aria-label="Recent users"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
        <div>
          <p className="eyebrow">Directory activity</p>
          <h2 className="section-title mt-1.5 text-[1.65rem]">Recent users</h2>
          <p className="mt-1.5 text-sm text-muted">
            The newest members of your workspace.
          </p>
        </div>
        <Link to="/users" className="btn btn-ghost btn-sm">
          View all
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <ul className="divided-list flex-1">
          {skeletonRows.map((row) => (
            <li key={row} className="flex items-center gap-3 px-5 py-4 sm:px-6">
              <span className="skeleton h-10 w-10 shrink-0" />
              <div className="flex-1 space-y-2">
                <span className="skeleton block h-3.5 w-36 max-w-[60%]" />
                <span className="skeleton block h-3 w-48 max-w-[80%]" />
              </div>
              <span className="skeleton hidden h-6 w-20 sm:block" />
            </li>
          ))}
        </ul>
      ) : users.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
          <span className="icon-tile tone-info">
            <UserRound aria-hidden="true" />
          </span>
          <h3 className="section-title mt-4 text-xl">No users yet</h3>
          <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted">
            When people join your workspace, their accounts will appear here.
          </p>
        </div>
      ) : (
        <ul className="divided-list flex-1">
          {users.map((user) => {
            const name = user.fullName || user.username;
            const roles = user.roles ?? [];

            return (
              <li
                key={user.id}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-panel-3 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <Avatar name={name} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {name}
                      </p>
                      <span
                        className={`badge ${
                          user.isActive ? "badge-success" : "badge-neutral"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pl-[3.25rem] sm:justify-end sm:pl-0">
                  <div className="flex flex-wrap gap-1.5">
                    {roles.length > 0 ? (
                      <>
                        {roles.slice(0, 2).map((role) => (
                          <span
                            key={role.id}
                            className="badge badge-primary"
                            title={`Level ${roleLevel(role)}`}
                          >
                            <span>{role.name}</span>
                            <span className="opacity-60">
                              L{roleLevel(role)}
                            </span>
                          </span>
                        ))}
                        {roles.length > 2 && (
                          <span className="badge badge-neutral">
                            +{roles.length - 2}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="badge badge-neutral">No role</span>
                    )}
                  </div>

                  <Link
                    to={`/user/${user.id}`}
                    className="btn btn-ghost btn-sm btn-icon"
                    aria-label={`View ${name}'s profile`}
                    title="View profile"
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default RecentUsers;
