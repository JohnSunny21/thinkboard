import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must contain more then 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await register(email.trim().toLowerCase(), password);

      toast.success("Account created successfully!");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <section className="card bg-base-100 shadow-xl w-full max-w-md">
        <div className="card-body">
          <h1 className="text-3xl font-bold text-center text-primary">
            ThinkBoard
          </h1>

          <h2 className="text-xl font-semibold text-center">
            Create your account
          </h2>

          <p className="text-center text-base-content/60">
            Start organizing your thoughts.
          </p>

          <form onSubmit={handleSubmit} className="mt-4">
            <div className="form-control mb-4">
              <label className="label" htmlFor="register-email">
                <span className="label-text">Email</span>
              </label>

              <input
                id="register-email"
                type="email"
                className="input input-bordered"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-control mb-4">
              <label className="label" htmlFor="register-password">
                <span className="label-text">Password</span>
              </label>

              <input
                id="register-password"
                type="password"
                className="input input-bordered"
                placeholder="At least 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />

              <label className="label">
                <span className="label-text-alt text-base-content/60">
                  Maximum 72 UTF-8 bytes for bcrypt compatibility.
                </span>
              </label>
            </div>

            <div className="form-control mb-5">
              <label className="label" htmlFor="confirm-password">
                <span className="label-text">Confirm password</span>
              </label>

              <input
                id="confirm-password"
                type="password"
                className="input input-bordered"
                placeholder="Re-enter your password"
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
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center mt-4 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="link link-primary">
              Log in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export default RegisterPage;
