import { useContext } from "react";
import { KeyRound, ShieldCheck, Sparkles, UserKey } from "lucide-react";
import AuthContext from "../context/AuthContext";
import PageHeader from "../components/ui/PageHeader";
import type { Permission as PermissionType } from "../types/user";
import { permissionKey } from "../utils/rbac";

function Permission() {
  const auth = useContext(AuthContext);
  const roles = auth?.user?.roles ?? [];

  const permissionMap = new Map<string, PermissionType>();
  roles.forEach((role) => {
    (role.permissions ?? []).forEach((permission) => {
      const key = permissionKey(permission);
      if (!permissionMap.has(key)) permissionMap.set(key, permission);
    });
  });
  const permissions = Array.from(permissionMap.values());

  const grouped = new Map<string, PermissionType[]>();
  permissions.forEach((permission) => {
    const resource = permission.resource || "general";
    const existing = grouped.get(resource) ?? [];
    existing.push(permission);
    grouped.set(resource, existing);
  });
  const groupedPermissions = Array.from(grouped.entries()).sort(([a], [b]) =>
    a.localeCompare(b),
  );

  const summary = [
    {
      label: "Permissions",
      value: permissions.length,
      icon: KeyRound,
      tone: "primary",
    },
    {
      label: "Resources",
      value: groupedPermissions.length,
      icon: ShieldCheck,
      tone: "accent",
    },
    {
      label: "Roles",
      value: roles.length,
      icon: UserKey,
      tone: "info",
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Access control"
        title={
          <>
            Permissions,{" "}
            <em className="font-normal italic text-primary">in plain sight</em>
          </>
        }
        description="See exactly what your roles allow, grouped by the resources they protect."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {summary.map((item, index) => {
          const Icon = item.icon;
          return (
            <article
              key={item.label}
              className="app-card animate-rise flex items-center gap-4 p-4 sm:p-5"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <span className={`icon-tile tone-${item.tone}`}>
                <Icon aria-hidden="true" />
              </span>
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-muted">
                  {item.label}
                </p>
                <p className="mt-1 text-3xl font-bold leading-none tracking-tight text-ink">
                  {item.value}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <section className="mt-6" aria-label="Permissions granted to you">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Granted to you</p>
            <h2 className="section-title mt-1.5 text-[1.65rem]">
              Permissions by resource
            </h2>
          </div>
          <span className="badge badge-neutral">
            {permissions.length} total
          </span>
        </div>

        {groupedPermissions.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {groupedPermissions.map(([resource, items], index) => (
              <article
                key={resource}
                className="app-card animate-rise p-5 sm:p-6"
                style={{ animationDelay: `${140 + index * 60}ms` }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="icon-tile">
                      <KeyRound aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="section-title truncate text-xl capitalize leading-tight">
                        {resource}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-muted">
                        {items.length}{" "}
                        {items.length === 1 ? "permission" : "permissions"}
                      </p>
                    </div>
                  </div>
                  <span className="badge badge-primary shrink-0">
                    {items.length}
                  </span>
                </div>

                <ul className="divided-list mt-4">
                  {items.map((permission, permissionIndex) => (
                    <li
                      key={`${permission.action}:${permission.resource}:${
                        permission.id ?? permissionIndex
                      }`}
                      className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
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
                      </div>
                      <span className="badge badge-accent shrink-0 capitalize">
                        {permission.action}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        ) : (
          <div className="app-card px-6 py-12 text-center">
            <span className="icon-tile tone-info mx-auto">
              <KeyRound aria-hidden="true" />
            </span>
            <h2 className="section-title mt-4 text-2xl">
              No permissions to show yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              When your account is assigned a role with permissions, they will
              be listed here by resource.
            </p>
          </div>
        )}
      </section>

      <section className="app-card animate-rise mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <span className="icon-tile tone-info">
          <Sparkles aria-hidden="true" />
        </span>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="section-title text-xl">
              Permission management is on its way
            </h2>
            <span className="badge badge-info">Coming soon</span>
          </div>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Editing the permission matrix will live here. For now, this page
            shows every permission your current roles grant you.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Permission;
