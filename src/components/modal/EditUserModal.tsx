import { useContext, useState } from "react";
import type { Role, UpdateUserPayload, User } from "../../types/user";
import { updateUser } from "../../services/userService";
import AuthContext from "../../context/AuthContext";
import {
  highestRoleLevel,
  isSelf,
  canEditUser,
  roleLevel,
} from "../../utils/rbac";
import axios from "axios";

interface EditUserFormData {
  fullName: string;
  email: string;
  isActive: boolean;
  roleIds: number[];
}

interface EditUserModalProps {
  user: User;
  onClose: () => void;
  onSuccess: () => void;
  roleOptions: Role[];
}

function EditUserModal({
  user,
  onClose,
  onSuccess,
  roleOptions,
}: EditUserModalProps) {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error("EditUserModal must be used within AuthProvider.");
  }

  // Mounted only while the modal is open, so the form initializes straight from the user prop.
  const [formData, setFormData] = useState<EditUserFormData>(() => ({
    fullName: user.fullName,
    email: user.email,
    isActive: user.isActive,
    roleIds: user.roles.map((role) => role.id),
  }));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const actor = auth.user;
  const editingSelf = isSelf(actor, user);
  const allowedToEdit = canEditUser(actor, user);
  const actorLevel = highestRoleLevel(actor);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedRoleIds = Array.from(e.target.selectedOptions, (option) =>
      Number(option.value),
    );

    setFormData((prev) => ({
      ...prev,
      roleIds: selectedRoleIds,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!allowedToEdit) {
      setError(
        "You cannot edit a user whose role level is equal to or higher than your own.",
      );
      return;
    }

    if (!formData.fullName.trim() || !formData.email.trim()) {
      setError("Please complete all fields.");
      return;
    }

    if (!editingSelf) {
      if (formData.roleIds.length === 0) {
        setError("Please select at least one role.");
        return;
      }

      const allowedRoleIds = new Set(roleOptions.map((role) => role.id));
      if (formData.roleIds.some((id) => !allowedRoleIds.has(id))) {
        setError(
          `You can only assign roles at or below your highest role level (${actorLevel}).`,
        );
        return;
      }
    }

    setLoading(true);

    try {
      // Own profile edits only touch profile fields — roles and active status
      // are never sent for the logged-in user. The backend rejects any change anyway.
      const payload: UpdateUserPayload = editingSelf
        ? {
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
          }
        : {
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
            isActive: formData.isActive,
            roleIds: formData.roleIds,
          };

      await updateUser(user.id, payload);

      if (editingSelf) {
        try {
          await auth.refreshUser();
        } catch {
          // Profile update already succeeded; a failed refresh should not mask it.
        }
      }

      onSuccess();
      onClose();
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setError(error.response?.data?.message || "Failed to update user.");
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-user-title"
        className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="edit-user-title" className="mb-4 text-lg font-bold">
          {editingSelf ? "Edit Your Profile" : "Edit User"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                disabled={editingSelf}
              />
              Active User
            </label>
            {editingSelf && (
              <p className="mt-1 text-xs text-gray-500">
                You cannot change your own active status.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="roles">Assign Roles</label>
            <select
              id="roles"
              multiple
              value={formData.roleIds.map(String)}
              onChange={handleRoleChange}
              disabled={editingSelf || roleOptions.length === 0}
              className="w-full rounded-lg border px-3 py-2 disabled:bg-gray-100"
              size={Math.min(4, Math.max(2, roleOptions.length || 2))}
            >
              {roleOptions.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name} (level {roleLevel(role)})
                </option>
              ))}
            </select>
            {editingSelf ? (
              <p className="mt-1 text-xs text-gray-500">
                You cannot change your own roles or active status.
              </p>
            ) : (
              <p className="mt-1 text-xs text-gray-500">
                You can only assign roles at or below your highest role level (
                {actorLevel}). Hold Ctrl (Windows) or Command (Mac) to select
                multiple roles.
              </p>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border px-4 py-2"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !allowedToEdit}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update User"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditUserModal;
