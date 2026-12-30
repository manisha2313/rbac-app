import { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  UserRound,
} from "lucide-react";
import authService from "../services/authService.ts";
import AuthContext from "../context/AuthContext.tsx";
import AuthShell from "../components/auth/AuthShell";

function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.username || !formData.password) {
      setError("Please fill in all fields");
      return false;
    }
    return true;
  };

  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error(
      "AuthContext is undefined. Make sure you are using the AuthProvider.",
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!validateForm()) return;
    setLoading(true);
    try {
      const response = await authService.login(
        formData.username.trim(),
        formData.password,
      );
      if (response.success && response.token) {
        auth.setAuth(response.token, response.user);
        navigate("/dashboard");
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (error: unknown) {
      console.error("Login failed:", error);
      setError(
        "Unable to sign in. Please check your credentials and try again",
      );
    } finally {
      setLoading(false);
    }
  };

  if (auth.isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title={
        <>
          Sign in to{" "}
          <em className="font-normal italic text-primary">continue</em>
        </>
      }
      subtitle="Manage people, roles, and permissions from one calm, considered workspace."
      footer={
        <p>
          New to RBC Access?{" "}
          <Link
            to="/register"
            className="font-semibold text-primary hover:underline"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="auth-form space-y-4" noValidate>
        <div>
          <label htmlFor="username" className="field-label">
            Username
          </label>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="username"
              type="text"
              onChange={handleChange}
              value={formData.username}
              name="username"
              placeholder="Enter your username"
              autoComplete="username"
              className="field pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="field-label">
            Password
          </label>
          <div className="relative">
            <LockKeyhole
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              onChange={handleChange}
              value={formData.password}
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              className="field pl-10 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex items-center px-3.5 text-muted transition-colors hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="alert alert-danger">
            <AlertCircle aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full py-3"
        >
          {loading ? (
            <>
              <Loader2 className="spinner" aria-hidden="true" />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}

export default Login;
