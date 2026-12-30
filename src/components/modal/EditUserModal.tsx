import { useContext, useState } from "react";
import axios from "axios";
import { AlertCircle, Loader2, Pencil } from "lucide-react";
import type { Role, UpdateUserPayload, User } from "../../types/user";
import { updateUser } from "../../services/userService";
import AuthContext from "../../context/AuthContext";
import {
  highestRoleLevel,
  isSelf,
  canEditUser,
  roleLevel,
} from "../../utils/rbac";
import ModalShell from "../ui/ModalShell";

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
    <ModalShell
      titleId="edit-user-title"
      title={editingSelf ? "Edit your profile" : "Edit user"}
      description={
        editingSelf
          ? "Update the details shown on your profile."
          : "Adjust profile details, status, and role assignments."
      }
      icon={<Pencil aria-hidden="true" />}
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="field-label">
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="email" className="field-label">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="field"
            />
          </div>
        </div>

        <div>
          <label
            className={`flex items-center gap-3 rounded-[var(--t-radius-control)] border p-3.5 ${
              editingSelf ? "opacity-70" : "cursor-pointer"
            }`}
            style={{
              borderColor: "var(--t-field-border)",
              background: "var(--t-surface-2)",
            }}
          >
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              disabled={editingSelf}
              className="checkbox"
            />
            <span className="text-sm font-semibold text-ink">Active user</span>
          </label>
          {editingSelf && (
            <p className="field-hint">
              You cannot change your own active status.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="roles" className="field-label">
            Assign roles
          </label>
          <select
            id="roles"
            multiple
            value={formData.roleIds.map(String)}
            onChange={handleRoleChange}
            disabled={editingSelf || roleOptions.length === 0}
            className="field"
            size={Math.min(5, Math.max(2, roleOptions.length || 2))}
          >
            {roleOptions.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name} (level {roleLevel(role)})
              </option>
            ))}
          </select>
          {editingSelf ? (
            <p className="field-hint">
              You cannot change your own roles or active status.
            </p>
          ) : (
            <p className="field-hint">
              You can only assign roles at or below your highest role level (
              {actorLevel}). Hold Ctrl (Windows) or Command (Mac) to select
              multiple roles.
            </p>
          )}
        </div>

        {error && (
          <div role="alert" className="alert alert-danger">
            <AlertCircle aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !allowedToEdit}
            className="btn btn-primary"
          >
            {loading ? (
              <>
                <Loader2 className="spinner" aria-hidden="true" />
                Updating...
              </>
            ) : (
              <>
                <Pencil aria-hidden="true" />
                Update user
              </>
            )}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export default EditUserModal;
