import { useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { Link } from "react-router";
import axios from "axios";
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

  const totalPages = Math.ceil(filteredUsers.length / 10);
  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) {
      return;
    }
    setCurrentPage(newPage);
  };

  const canCreateUsers = heldPermissions.has("create:users");
  const canUpdateUsers = heldPermissions.has("update:users");
  const canDeleteUsers = heldPermissions.has("delete:users");

  return (
    <div className="min-h-screen mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-600">Manage system users and their roles.</p>
        </div>
        {canCreateUsers && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            <span className="mr-2">+</span>
            Add User
          </button>
        )}
      </div>
      <div className="flex flex-row sm:px-6 lg:px-6 gap-4 bg-white shadow rounded-lg  sm:p-6 xl:p-8 mb-4 mt-4">
        <search className="w-full flex flex-col justify-center">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none border-gray-300 focus:ring-2 focus:ring-blue-500"
          />
        </search>

        <div className="w-1/2 flex flex-col justify-items-center">
          <select
            id="role"
            value={selectedRoleId}
            onChange={(event) => setSelectedRoleId(event.target.value)}
            className="w-full rounded-lg border px-3 py-2 "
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
          onClick={() => {
            setSearchTerm("");
            setSelectedRoleId("");
          }}
          className=" sm:px-6 py-2 w-1/6 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Clear
        </button>
      </div>
      <div>
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 whitespace-nowrap">
                    Loading...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 whitespace-nowrap">
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const selfRow = isSelf(actor, user);
                  const canEdit =
                    canUpdateUsers && canEditUser(actor, user);
                  const canDelete =
                    canDeleteUsers && canDeleteUser(actor, user);

                  return (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          to={`/user/${user.id}`}
                          className="px-6 py-4 whitespace-nowrap text-blue-500 hover:text-blue-700"
                        >
                          {user.fullName || user.username}
                        </Link>
                        {selfRow && (
                          <span className="ml-2 text-xs text-gray-500">
                            (you)
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user.roles
                          .map((role) => `${role.name} (level ${roleLevel(role)})`)
                          .join(", ") || "No role"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {canEdit && (
                          <button
                            onClick={() => handleEditClick(user)}
                            className="text-blue-500 hover:text-blue-700"
                          >
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="text-red-500 hover:text-red-700 ml-2"
                            onClick={() => handleDeleteClick(user)}
                          >
                            Delete
                          </button>
                        )}
                        {!canEdit && !canDelete && (
                          <span
                            className="text-sm text-gray-400"
                            title="You cannot modify a user whose role level is equal to or higher than yours"
                          >
                            View only
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          {error && (
            <p role="alert" className="px-6 py-3 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>
        <div className="flex justify-center mt-4">
          <div className="flex">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              className="text-sm background-gray-200 px-2 py-1 rounded hover:bg-gray-300"
            >
              Previous
            </button>
            <button className="mx-2 text-sm background-gray-200 px-2 py-1 rounded hover:bg-gray-300">
              {currentPage} of {totalPages || 1}
            </button>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              className="text-sm background-gray-200 px-2 py-1 rounded hover:bg-gray-300"
            >
              Next
            </button>
          </div>
        </div>
      </div>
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
