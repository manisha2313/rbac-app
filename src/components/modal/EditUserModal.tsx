import { useEffect, useState } from "react";
import type { User } from "../../types/user";
import { updateUser } from "../../services/userService";
import axios from "axios";
interface EditUserFormData {
  fullName: string;
  email: string;
  isActive: boolean;
  roleIds: number[];
}

interface EditUserModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: () => void;
}

interface RoleOption {
  id: number;
  name: string;
}

const roleOptions: RoleOption[] = [
  { id: 1, name: "Admin" },
  { id: 2, name: "Manager" },
  { id: 3, name: "HR" },
  { id: 4, name: "Employee" },
];

function EditUserModal({
  isOpen,
  user,
  onClose,
  onSuccess,
}: EditUserModalProps) {
  const [formData, setFormData] = useState<EditUserFormData>({
    fullName: "",
    email: "",
    isActive: true,
    roleIds: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (isOpen && user) {
      setFormData({
        fullName: user.fullName,
        email: user.email,
        isActive: user.isActive,
        roleIds: user.roles.map((role) => role.id),
      });
    }
  }, [isOpen, user]);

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

  if (!isOpen || !user) return null;
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      formData.roleIds.length === 0
    ) {
      setError("Please complete all fields and select at least one role.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await updateUser(user.id, {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        isActive: formData.isActive,
        roleIds: formData.roleIds,
      });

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
          Edit User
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
              />
              Active User
            </label>
          </div>

          <div>
            <label htmlFor="roles">Assign Roles</label>
            <select
              id="roles"
              multiple
              value={formData.roleIds.map(String)}
              onChange={handleRoleChange}
              className="w-full rounded-lg border px-3 py-2"
            >
              {roleOptions.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Hold Ctrl (Windows) or Command (Mac) to select multiple roles.
            </p>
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

            <button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update User"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditUserModal;
