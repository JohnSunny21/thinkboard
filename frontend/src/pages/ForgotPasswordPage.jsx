import { useState } from "react";
import { Link } from "react-router";
import toast from "react-hot-toast";

import api from "../lib/axios";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });

      setSubmitted(true);
      toast.success(response.data.message);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to request password reset.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <section className="card bg-base-100 shadow-xl w-full max-w-md">
        <div className="card-body">
          <h1 className="text-2xl font-bold">Forgot password?</h1>

          <p className="text-base-content/60">
            Enter your account email. If an account exists, we'll send a
            password reset link.
          </p>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="mt-4">
              <label className="label" htmlFor="forgot-email">
                <span className="label-text">Email address</span>
              </label>

              <input
                id="forgot-email"
                type="email"
                className="input input-bordered w-full mb-4"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          ) : (
            <p className="text-success mt-4">
              If an account exists, a password reset link will be sent.
            </p>
          )}

          <Link to="/login" className="link link-primary mt-4 text-center">
            Back to login
          </Link>
        </div>
      </section>
    </main>
  );
};

export default ForgotPasswordPage;
