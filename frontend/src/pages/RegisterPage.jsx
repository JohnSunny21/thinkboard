import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";
import { getApiErrorMessage } from "../lib/apiError";
import { SpellCheck } from "lucide-react";




const RegisterPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if(password.length < 8){
      toast.error(
        "Password must contain at least 8 characters."
      );
      return;
    }

    const passwordBytes = new TextEncoder().encode(password).length;

    if(passwordBytes > 72){
      toast.error(
        "Password cannot exceed 72 UTF-8 bytes."
      );
      return;
    }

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
      toast.error(getApiErrorMessage(
        error,
        "Unable to create your account."
      ));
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
              <label
                className="label"
                htmlFor="register-email"
              >
                <span className="label-text">Email</span>
              </label>

              <input
                id="register-email"
                type="email"
                className="input input-bordered"
                placeholder="you@example.com"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <div className="mb-4">
              <PasswordInput
                id="register-password"
                label="Password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="At least 8 characters"
                autoComplete="new-password"
                minLength={8}
                disabled={loading}
              />

              <p className="text-xs text-base-content/60 mt-2">
                At least 8 characters. Maximum 72 UTF-8 bytes.
              </p>
            </div>

            <div className="mb-5">
              <PasswordInput
                id="confirm-password"
                label="Confirm password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Re-enter your password"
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
                  Creating account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <p className="text-center mt-4 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="link link-primary"
            >
              Log in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export default RegisterPage;
