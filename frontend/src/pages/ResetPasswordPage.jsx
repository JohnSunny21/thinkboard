import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import toast from "react-hot-toast";

import api from "../lib/axios";
import PasswordInput from "../components/PasswordInput";
import { getApiErrorMessage } from "../lib/apiError";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  // const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (!token) {
      toast.error("The password reset link is invalid.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      toast.error("Password cannot exceed 72 UTF-8 bytes.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/reset-password", {
        token,
        password,
      });

      setCompleted(true);
      toast.success(response.data.message || "Password reset successfully.");

      // The user must log in using the new password.
      // navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to reset password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <section className="card bg-base-100 shadow-xl w-full max-w-md">
        <div className="card-body">
          <h1 className="text-2xl font-bold">
            Reset your password
          </h1>

          {!token ? (
            <>
              <p className="text-error">
                This reset link is invalid or missing its token.
              </p>

              <Link
                to="/forgot-password"
                className="btn btn-primary"
              >
                Request a new link
              </Link>
            </>
          ) : completed ? (
            <>
              <div className="alert alert-success">
                Your password has been reset successfully.
              </div>

              <Link
                to="/login"
                className="btn btn-primary mt-4"
              >
                Continue to Login
              </Link>
            </>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-4"
            >
              <div className="mb-4">
                <PasswordInput
                  id="new-password"
                  label="New password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  minLength={8}
                  disabled={loading}
                />
              </div>

              <div className="mb-5">
                <PasswordInput
                  id="confirm-new-password"
                  label="Confirm new password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  minLength={8}
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    Resetting...
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>
            </form>
          )}

          <Link
            to="/login"
            className="link link-primary mt-4 text-center"
          >
            Back to login
          </Link>
        </div>
      </section>
    </main>
  );
};

export default ResetPasswordPage;