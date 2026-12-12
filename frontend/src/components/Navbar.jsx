import { useState } from "react";

import {
  PlusIcon,
  LogOutIcon,
  SettingsIcon,
  MenuIcon,
  XIcon,
  NotebookPenIcon,
  LayoutDashboardIcon,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-base-300 bg-base-100/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">

          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-primary sm:text-2xl"
          >
            <NotebookPenIcon className="size-7" />
            THINKBOARD
          </Link>



          <nav className="hidden items-center gap-2 md:flex">
            <Link to="/" className="btn btn-ghost btn-sm gap-2">
              <LayoutDashboardIcon className="size-4" />
              Dashboard
            </Link>

            <Link to="/create" className="btn btn-primary btn-sm gap-2">
              <PlusIcon className="size-4" />
              New Note
            </Link>

            <Link to="/settings" className="btn btn-ghost btn-sm gap-2">
              <SettingsIcon className="size-4" />
              Settings
            </Link>

            <div className="mx-2 h-7 w-px bg-base-300" aria-hidden="true" />

            <span
              className="max-w-48 truncate text-sm text-base-content/60"
              title={user?.email}
            >
              {user?.email}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-ghost btn-sm text-error"
              disabled={loggingOut}
            >
              {loggingOut ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <LogOutIcon className="size-4" />
              )}
              Logout
            </button>
          </nav>


          <button
            type="button"
            className="btn btn-ghost btn-square md:hidden"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <XIcon className="size-6" />
            ) : (
              <MenuIcon className="size-6" />
            )}
          </button>

        </div>

        {/*  Mobile navigation */}
        {menuOpen && (
          <nav className="flex flex-col gap-2 border-t border-base-300 py-4 md:hidden">
            <div className="mb-2 px-3 text-sm text-base-content/60">
              {user?.email}
            </div>

            <Link
              to="/"
              onClick={closeMenu}
              className="btn btn-ghost justify-start"
            >
              <LayoutDashboardIcon className="size-5" />
              Dashboard
            </Link>

            <Link
              to="/create"
              onClick={closeMenu}
              className="btn btn-primary justify-start"
            >
              <PlusIcon className="size-5" />
              New Note
            </Link>

            <Link
              to="/settings"
              onClick={closeMenu}
              className="btn btn-ghost justify-start"
            >
              <SettingsIcon className="size-5" />
              Settings
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-ghost justify-start text-error"
              disabled={loggingOut}
            >
              {loggingOut ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <LogOutIcon className="size-5" />
              )}
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </nav>
        )}

      </div>
    </header>
  );
};

export default Navbar;
