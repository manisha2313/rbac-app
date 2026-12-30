import type { Permission, Role, User } from "../types/user";

// Client-side mirrors of backend/utils/rolePolicy.js.
// These checks are for UX only; the API remains the source of truth.

export function roleLevel(role?: Pick<Role, "level"> | null): number {
  const level = Number(role?.level);
  return Number.isFinite(level) ? level : 0;
}

export function highestRoleLevel(
  user?: Pick<User, "roles"> | null,
): number {
  const roles = user?.roles ?? [];
  if (roles.length === 0) return -1;
  return Math.max(...roles.map((role) => roleLevel(role)));
}

export function isSelf(
  actor?: Pick<User, "id"> | null,
  target?: Pick<User, "id"> | null,
): boolean {
  if (!actor || !target) return false;
  return Number(actor.id) === Number(target.id);
}

/** Roles the actor may hand out: only roles at or below their highest role level. */
export function getAssignableRoles(
  actor: Pick<User, "roles"> | null | undefined,
  roles: Role[],
): Role[] {
  if (!actor) return [];
  const actorLevel = highestRoleLevel(actor);
  return roles
    .filter((role) => roleLevel(role) <= actorLevel)
    .sort((a, b) => roleLevel(b) - roleLevel(a));
}

/** Self rows are profile-only; other rows require a strictly lower role level. */
export function canEditUser(
  actor: User | null | undefined,
  target: User | null | undefined,
): boolean {
  if (!actor || !target) return false;
  if (isSelf(actor, target)) return true;
  return highestRoleLevel(actor) > highestRoleLevel(target);
}

export function canDeleteUser(
  actor: User | null | undefined,
  target: User | null | undefined,
): boolean {
  if (!actor || !target || isSelf(actor, target)) return false;
  return highestRoleLevel(actor) > highestRoleLevel(target);
}

export function permissionKey(
  permission: Pick<Permission, "action" | "resource">,
): string {
  return `${permission.action}:${permission.resource}`;
}

/** Effective permissions held by the user across all of their roles. */
export function getHeldPermissionKeys(
  user?: Pick<User, "roles"> | null,
): Set<string> {
  const keys = new Set<string>();
  for (const role of user?.roles ?? []) {
    for (const permission of role.permissions ?? []) {
      keys.add(permissionKey(permission));
    }
  }
  return keys;
}

export function hasPermission(
  user: Pick<User, "roles"> | null | undefined,
  permission: string,
): boolean {
  return getHeldPermissionKeys(user).has(permission);
}
