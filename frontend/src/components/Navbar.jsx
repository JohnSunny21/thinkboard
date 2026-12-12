import { useState } from "react";

import { PlusIcon, LogOutIcon, SettingsIcon } from "lucide-react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();

      toast.success("Logged out successfully");
      navigate("/login", { replace: true });
    } catch {
      toast.error(
        "Unable to contact the server. Your local session has been cleared.",
      );
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="bg-base-300 border-b border-base-content/10">
      <div className="mx-auto max-w-6xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="text-2xl sm:text-3xl font-bold text-primary font-mono tracking-tight"
          >
            THINKBOARD
          </Link>

          <div className="flex items-center gap-3">
            <span
              className="text-sm text-base-content/70 hidden sm:block"
              title={user?.email}
            >
              {user?.email}
            </span>

            <Link to="/create" className="btn btn-primary btn-sm">
              <PlusIcon className="size-5" />
              <span>New Note</span>
            </Link>


            <Link 
              to="/settings"
              className="btn btn-ghost btn-sm"
              aria-label="Settings"
              >
                <SettingsIcon className="size-5" />
                <span>Settings</span>
              </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-ghost btn-sm"
              disabled={loggingOut}
            >
              {loggingOut ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <LogOutIcon className="size-5" />
              )}

              <span>{loggingOut ? "Logging out..." : "Logout"}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
