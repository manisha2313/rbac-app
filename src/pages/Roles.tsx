import { useContext } from "react";
import { ShieldCheck, Sparkles } from "lucide-react";
import AuthContext from "../context/AuthContext";
import PageHeader from "../components/ui/PageHeader";
import { roleLevel } from "../utils/rbac";

function Roles() {
  const auth = useContext(AuthContext);
  const roles = [...(auth?.user?.roles ?? [])].sort(
    (a, b) => roleLevel(b) - roleLevel(a),
  );

  return (
    <div>
      <PageHeader
        eyebrow="Access control"
        title={
          <>
            Roles,{" "}
            <em className="font-normal italic text-primary">clearly</em>{" "}
            defined
          </>
        }
        description="Define access levels and keep responsibilities cleanly separated across your workspace."
      />

      {roles.length > 0 ? (
        <section aria-label="Your assigned roles">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Your access</p>
              <h2 className="section-title mt-1.5 text-[1.65rem]">
                Assigned to you
              </h2>
            </div>
            <span className="badge badge-neutral">
              <ShieldCheck aria-hidden="true" />
              {roles.length} {roles.length === 1 ? "role" : "roles"}
            </span>
          </div>

          <div
            className={`grid gap-4 ${
              roles.length > 1 ? "lg:grid-cols-2" : ""
            }`}
          >
            {roles.map((role, index) => {
              const permissions = role.permissions ?? [];

              return (
                <article
                  key={role.id}
                  className="app-card animate-rise flex h-full flex-col p-5 sm:p-6"
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="icon-tile">
                        <ShieldCheck aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="section-title truncate text-2xl leading-tight">
                          {role.name}
                        </h3>
                        <p className="mt-1 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-muted">
                          Role level {roleLevel(role)}
                        </p>
                      </div>
                    </div>
                    <span className="badge badge-primary shrink-0">
                      Level {roleLevel(role)}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {role.description ||
                      "No description has been added for this role yet."}
                  </p>

                  <div
                    className="mt-5 pt-4"
                    style={{ borderTop: "1px solid var(--t-line)" }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-muted">
                        Permissions
                      </p>
                      <span className="badge badge-neutral">
                        {permissions.length}
                      </span>
                    </div>

                    {permissions.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {permissions.slice(0, 8).map((permission, index) => (
                          <span
                            key={`${permission.id ?? permission.name}-${index}`}
                            className="badge badge-neutral"
                          >
                            {permission.name}
                          </span>
                        ))}
                        {permissions.length > 8 && (
                          <span className="badge badge-primary">
                            +{permissions.length - 8} more
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-muted">
                        No permissions attached to this role.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="app-card animate-rise px-6 py-12 text-center">
          <span className="icon-tile tone-accent mx-auto">
            <ShieldCheck aria-hidden="true" />
          </span>
          <h2 className="section-title mt-4 text-2xl">
            No roles assigned yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Once an administrator assigns a role to your account, its access
            level and permissions will appear here.
          </p>
        </div>
      )}

      <section className="app-card animate-rise mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <span className="icon-tile tone-info">
          <Sparkles aria-hidden="true" />
        </span>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="section-title text-xl">
              Full role management is on its way
            </h2>
            <span className="badge badge-info">Coming soon</span>
          </div>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Creating custom roles and tuning their permissions will live here.
            For now, this page reflects the roles attached to your account.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Roles;
