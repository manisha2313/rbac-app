import { useState } from "react";
import axios from "axios";
import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import type { CreateUserPayload, Role } from "../../types/user.ts";
import { createUser } from "../../services/userService.ts";
import { roleLevel } from "../../utils/rbac.ts";
import ModalShell from "../ui/ModalShell";

interface AddUserModalProps {
  onClose: () => void;
  onSuccess: () => void;
  roleOptions: Role[];
}

const EMPTY_FORM: CreateUserPayload = {
  username: "",
  email: "",
  fullName: "",
  password: "",
  roleIds: [],
};

function Modal({ onClose, onSuccess, roleOptions }: AddUserModalProps) {
  const [formData, setFormData] = useState<CreateUserPayload>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedRoleId = e.target.value;

    setFormData((prev) => ({
      ...prev,
      roleIds: selectedRoleId ? [Number(selectedRoleId)] : [],
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (formData.roleIds.length === 0) {
      setError("Please select a role.");
      return;
    }

    const allowedRoleIds = new Set(roleOptions.map((role) => role.id));
    if (formData.roleIds.some((id) => !allowedRoleIds.has(id))) {
      setError(
        "You can only assign roles at or below your own highest role level.",
      );
      return;
    }

    setLoading(true);

    try {
      const response = await createUser(formData);

      if (response.success) {
        onSuccess();
        onClose();
      } else {
        setError(response.message || "Failed to create user");
      }
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        const backendMessage = error.response?.data?.message;
        setError(backendMessage || "Unable to connect to the server");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      titleId="add-user-title"
      title="Add user"
      description="Create an account and choose the role it starts with."
      icon={<UserPlus aria-hidden="true" />}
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
              className="field"
              name="fullName"
              placeholder="Jane Doe"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="username" className="field-label">
              Username
            </label>
            <input
              id="username"
              className="field"
              name="username"
              placeholder="jane.doe"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="field-label">
            Email address
          </label>
          <input
            id="email"
            type="email"
            className="field"
            name="email"
            placeholder="jane@company.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="field-label">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="field"
            name="password"
            placeholder="Set an initial password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="role" className="field-label">
            Assign role
          </label>
          <select
            id="role"
            value={formData.roleIds[0] ?? ""}
            onChange={handleRoleChange}
            required
            disabled={roleOptions.length === 0}
            className="field"
          >
            <option value="">
              {roleOptions.length === 0
                ? "No assignable roles"
                : "Select a role"}
            </option>

            {roleOptions.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name} (level {roleLevel(role)})
              </option>
            ))}
          </select>
          <p className="field-hint">
            You can only assign roles at or below your own highest role level.
          </p>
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
            disabled={loading || roleOptions.length === 0}
            className="btn btn-primary"
          >
            {loading ? (
              <>
                <Loader2 className="spinner" aria-hidden="true" />
                Creating...
              </>
            ) : (
              <>
                <UserPlus aria-hidden="true" />
                Add user
              </>
            )}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export default Modal;
