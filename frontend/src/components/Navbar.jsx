import { PlusIcon, LogOutIcon } from "lucide-react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();

      toast.success("Logged out successfully");
      navigate("/login", { replace: true });
    } catch {
      toast.error("Unable to log out.");
    }
  };

  return (
    <header className="bg-base-300 border-b border-base-content/10">
      <div className="mx-auto max-w-6xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="text-3xl font-bold text-primary font-mono tracking-tight"
          >
            THINKBOARD
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-sm text-base-content/70 hidden sm:block">
              {user?.email}
            </span>

            <Link to="/create" className="btn btn-primary btn-sm">
              <PlusIcon className="size-5" />
              <span>New Note</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-ghost btn-sm"
            >
              <LogOutIcon className="size-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
