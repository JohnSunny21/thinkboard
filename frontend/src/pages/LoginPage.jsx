import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);

    try {
      await login(email.trim().toLowerCase(), password);

      toast.success("Welcome back!");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to log in.");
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

          <h2 className="text-xl font-semibold text-center">Welcome back</h2>

          <p className="text-center text-base-content/60">
            Log in to access your notes.
          </p>

          <form onSubmit={handleSubmit} className="mt-4">
            <div className="form-control mb-4">
              <label className="label" htmlFor="login-email">
                <span className="label-text">Email</span>
              </label>

              <input
                id="login-email"
                type="email"
                className="input input-bordered"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-control mb-2">
              <label className="label" htmlFor="login-password">
                <span className="label-text">Password</span>
              </label>

              <input
                id="login-password"
                type="password"
                className="input input-bordered"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <div className="text-right mb-5">
              <Link to="/forgot-password" className="link link-primary text-sm">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>

          <p className="text-center mt-4 text-sm">
            Don't have an account?{" "}
            <Link to="/register" className="link link-primary">
              Create one
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export default LoginPage;
