import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import {
  AlertCircle,
  Loader2,
  LockKeyhole,
  Mail,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users as UsersIcon,
  X,
} from "lucide-react";
import api from "../services/api";
import AddUserModal from "../components/modal/AddUserModal.tsx";
import ConfirmationModal from "../components/modal/ConfirmationModal.tsx";
import EditUserModal from "../components/modal/EditUserModal.tsx";
import { deleteUser } from "../services/userService.ts";
import AuthContext from "../context/AuthContext.tsx";
import type { Role, User } from "../types/user";
import {
  getAssignableRoles,
  canEditUser,
  canDeleteUser,
  isSelf,
  roleLevel,
  getHeldPermissionKeys,
} from "../utils/rbac";
import PageHeader from "../components/ui/PageHeader";
import Avatar from "../components/ui/Avatar";

interface UsersResponse {
  success: boolean;
  count: number;
  users: User[];
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message || fallback;
  }
  return err instanceof Error ? err.message : fallback;
}

function deriveRolesFromUsers(loadedUsers: User[]): Role[] {
  const roleMap = new Map<number, Role>();
  loadedUsers.forEach((user) => {
    (user.roles ?? []).forEach((role) => {
      if (!roleMap.has(role.id)) roleMap.set(role.id, role);
    });
  });
  return Array.from(roleMap.values());
}

async function fetchUsersAndRoles(
  canReadRoles: boolean,
): Promise<{ users: User[]; roles: Role[] }> {
  const response = await api.get<UsersResponse>("api/users");
  const loadedUsers = response.data.users;

  // Without read:roles (e.g. HR), skip /api/roles and derive the picker from
  // the roles visible on users so the page works without a 403.
  if (!canReadRoles) {
    return { users: loadedUsers, roles: deriveRolesFromUsers(loadedUsers) };
  }

  try {
    const rolesResponse = await api.get<{ roles: Role[] }>("/api/roles");
    return { users: loadedUsers, roles: rolesResponse.data.roles ?? [] };
  } catch {
    return { users: loadedUsers, roles: deriveRolesFromUsers(loadedUsers) };
  }
}

function Users() {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error("Users must be used within AuthProvider.");
  }

  const [users, setUsers] = useState<User[]>([]);
  const [roleOptions, setRoleOptions] = useState<Role[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isConfirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [userIdToDelete, setUserIdToDelete] = useState<number | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const actor = auth.user;
  const heldPermissions = useMemo(
    () => getHeldPermissionKeys(actor),
    [actor],
  );
  const canReadRoles = heldPermissions.has("read:roles");
  const assignableRoles = useMemo(
    () => getAssignableRoles(actor, roleOptions),
    [actor, roleOptions],
  );

  const handleEditClick = (user: User) => {
    if (!canEditUser(actor, user)) return;
    setSelectedUser(user);
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUsersAndRoles(canReadRoles);
      setUsers(data.users);
      setRoleOptions(data.roles);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load users"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    fetchUsersAndRoles(canReadRoles)
      .then((data) => {
        if (cancelled) return;
        setUsers(data.users);
        setRoleOptions(data.roles);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(getErrorMessage(err, "Failed to load users"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [canReadRoles]);

  const filteredUsers = users.filter((user) => {
    const query = searchTerm.trim().toLowerCase();

    const matchesSearch = [user.fullName, user.username, user.email].some(
      (value) => value.toLowerCase().includes(query),
    );
    const matchesRole =
      !selectedRoleId ||
      user.roles.some((role) => role.id === Number(selectedRoleId));

    return matchesSearch && matchesRole;
  });

  const handleDeleteClick = (user: User) => {
    if (!canDeleteUser(actor, user)) return;
    setUserIdToDelete(user.id);
    setConfirmationModalOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (userIdToDelete === null) return;

    setIsDeletingUser(true);
    setError(null);
    try {
      await deleteUser(userIdToDelete);
      setConfirmationModalOpen(false);
      setUserIdToDelete(null);
      await fetchUsers();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete user"));
    } finally {
      setIsDeletingUser(false);
      setConfirmationModalOpen(false);
      setUserIdToDelete(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / 10));
  const safePage = Math.min(currentPage, totalPages);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) {
      return;
    }
    setCurrentPage(newPage);
  };

  const hasActiveFilters = Boolean(searchTerm.trim() || selectedRoleId);
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedRoleId("");
    setCurrentPage(1);
  };

  const paginatedUsers = filteredUsers.slice(
    (safePage - 1) * 10,
    safePage * 10,
  );
  const rangeStart =
    filteredUsers.length === 0 ? 0 : (safePage - 1) * 10 + 1;
  const rangeEnd = Math.min(safePage * 10, filteredUsers.length);

  const canCreateUsers = heldPermissions.has("create:users");
  const canUpdateUsers = heldPermissions.has("update:users");
  const canDeleteUsers = heldPermissions.has("delete:users");

  return (
    <div>
      <PageHeader
        eyebrow="Directory"
        title="Users"
        description="Manage people, roles, and account access across your workspace."
        actions={
          canCreateUsers ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="btn btn-primary"
            >
              <Plus aria-hidden="true" />
              Add user
            </button>
          ) : undefined
        }
      />

      {error && (
        <div role="alert" className="alert alert-danger mb-5">
          <AlertCircle aria-hidden="true" />
          <div className="flex-1">
            <p className="font-semibold">Something went wrong</p>
            <p className="mt-0.5 opacity-90">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void fetchUsers()}
            disabled={loading}
            className="btn btn-secondary btn-sm"
          >
            {loading && <Loader2 className="spinner" aria-hidden="true" />}
            Retry
          </button>
        </div>
      )}

      <section className="app-card mb-5 p-4 sm:p-5" aria-label="Filter users">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search by name, username, or email..."
              value={searchTerm}
              aria-label="Search users"
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
              className="field pl-10"
            />
          </div>

          <div className="relative lg:w-64">
            <ShieldCheck
              className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <select
              id="role"
              aria-label="Filter by role"
              value={selectedRoleId}
              onChange={(event) => {
                setSelectedRoleId(event.target.value);
                setCurrentPage(1);
              }}
              className="field pl-10"
            >
              <option value="">All roles</option>
              {roleOptions.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="btn btn-secondary lg:w-auto"
          >
            <X aria-hidden="true" />
            Clear
          </button>
        </div>

        {hasActiveFilters && (
          <p className="mt-3 text-xs text-muted" role="status">
            Showing {filteredUsers.length} of {users.length}{" "}
            {users.length === 1 ? "user" : "users"}.
          </p>
        )}
      </section>

      <section
        className="app-card overflow-hidden"
        aria-busy={loading}
        aria-label="Users list"
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
          style={{ borderBottom: "1px solid var(--t-line)" }}
        >
          <div>
            <h2 className="section-title text-[1.55rem] leading-tight">
              All users
            </h2>
            <p className="mt-1 text-sm text-muted">
              Search, filter, and manage workspace access.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <span className="badge badge-primary">
                {filteredUsers.length}{" "}
                {filteredUsers.length === 1 ? "match" : "matches"}
              </span>
            )}
            <span className="badge badge-neutral">
              <UsersIcon aria-hidden="true" />
              {users.length} total
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table min-w-[820px]">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Roles</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={`user-skeleton-${index}`}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="skeleton h-9 w-9 shrink-0" />
                        <div className="space-y-2">
                          <span className="skeleton block h-3.5 w-32" />
                          <span className="skeleton block h-3 w-20" />
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="skeleton block h-3.5 w-40" />
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <span className="skeleton h-6 w-20" />
                        <span className="skeleton h-6 w-16" />
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <span className="skeleton h-7 w-14" />
                        <span className="skeleton h-7 w-16" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr className="hover:bg-transparent">
                  <td colSpan={4} className="px-6 py-16 text-center">
                    <span className="icon-tile tone-info mx-auto">
                      <UsersIcon aria-hidden="true" />
                    </span>
                    <h3 className="section-title mt-4 text-xl">
                      No users found
                    </h3>
                    <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
                      {hasActiveFilters
                        ? "We couldn't find anyone matching your current search and role filter."
                        : "There are no users in the workspace yet."}
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="btn btn-secondary btn-sm mt-5"
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => {
                  const selfRow = isSelf(actor, user);
                  const canEdit = canUpdateUsers && canEditUser(actor, user);
                  const canDelete =
                    canDeleteUsers && canDeleteUser(actor, user);
                  const displayName = user.fullName || user.username;

                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={displayName} size="sm" />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={`/user/${user.id}`}
                                className="font-semibold text-ink transition-colors hover:text-primary"
                              >
                                {displayName}
                              </Link>
                              {selfRow && (
                                <span className="badge badge-neutral">You</span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-muted">
                              @{user.username}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="inline-flex items-center gap-2">
                          <Mail
                            className="h-3.5 w-3.5 shrink-0 text-muted"
                            aria-hidden="true"
                          />
                          {user.email}
                        </span>
                      </td>

                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          {user.roles.length > 0 ? (
                            user.roles.map((role) => (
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
                            ))
                          ) : (
                            <span className="badge badge-neutral">No role</span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div className="flex flex-wrap items-center gap-1">
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => handleEditClick(user)}
                              className="action-link action-edit"
                            >
                              <Pencil aria-hidden="true" />
                              Edit
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              className="action-link action-danger"
                              onClick={() => handleDeleteClick(user)}
                            >
                              <Trash2 aria-hidden="true" />
                              Delete
                            </button>
                          )}
                          {!canEdit && !canDelete && (
                            <span
                              className="badge badge-neutral"
                              title="You cannot modify a user whose role level is equal to or higher than yours"
                            >
                              <LockKeyhole aria-hidden="true" />
                              View only
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <p className="sr-only" role="status">
          {loading
            ? "Loading users..."
            : `${filteredUsers.length} ${
                filteredUsers.length === 1 ? "user" : "users"
              } found.`}
        </p>

        <div
          className="flex flex-col items-center justify-between gap-3 px-5 py-4 text-xs text-muted sm:flex-row sm:px-6"
          style={{ borderTop: "1px solid var(--t-line)" }}
        >
          <p>
            {filteredUsers.length === 0
              ? "No users to display"
              : `Showing ${rangeStart}–${rangeEnd} of ${filteredUsers.length} ${
                  filteredUsers.length === 1 ? "user" : "users"
                }`}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePageChange(safePage - 1)}
              disabled={safePage <= 1}
              className="btn btn-secondary btn-sm"
            >
              Previous
            </button>
            <span
              className="min-w-[4.75rem] text-center text-xs font-semibold text-ink"
              aria-live="polite"
            >
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => handlePageChange(safePage + 1)}
              disabled={safePage >= totalPages}
              className="btn btn-secondary btn-sm"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {isModalOpen && (
        <AddUserModal
          onClose={() => setModalOpen(false)}
          onSuccess={fetchUsers}
          roleOptions={assignableRoles}
        />
      )}
      {selectedUser && (
        <EditUserModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onSuccess={fetchUsers}
          roleOptions={assignableRoles}
        />
      )}
      <ConfirmationModal
        isOpen={isConfirmationModalOpen}
        onClose={() => {
          if (isDeletingUser) return;
          setConfirmationModalOpen(false);
          setUserIdToDelete(null);
        }}
        onConfirm={confirmDeleteUser}
        isLoading={isDeletingUser}
      />
    </div>
  );
}

export default Users;
