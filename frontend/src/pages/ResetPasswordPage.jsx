import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import toast from "react-hot-toast";

import api from "../lib/axios";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!token) {
      toast.error("The password reset link is invalid.");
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
      toast.success(response.data.message);

      // The user must log in using the new password.
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <section className="card bg-base-100 shadow-xl w-full max-w-md">
        <div className="card-body">
          <h1 className="text-2xl font-bold">Reset your password</h1>

          {!token ? (
            <>
              <p className="text-error">
                This reset link is invalid or missing its token.
              </p>

              <Link to="/forgot-password" className="btn btn-primary">
                Request a new link
              </Link>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4">
              <div className="form-control mb-4">
                <label className="label" htmlFor="new-password">
                  <span className="label-text">New password</span>
                </label>

                <input
                  id="new-password"
                  type="password"
                  className="input input-bordered"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              <div className="form-control mb-5">
                <label className="label" htmlFor="confirm-new-password">
                  <span className="label-text">Confirm new password</span>
                </label>

                <input
                  id="confirm-new-password"
                  type="password"
                  className="input input-bordered"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={loading || completed}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}

          <Link to="/login" className="link link-primary mt-4 text-center">
            Back to login
          </Link>
        </div>
      </section>
    </main>
  );
};

export default ResetPasswordPage;
