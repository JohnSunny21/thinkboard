import { useState } from "react";

import { Link } from "react-router";

import {
  ArrowLeftIcon,
  SettingsIcon,
  PaletteIcon,
  LayoutDashboardIcon,
  UserRoundIcon,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

import { getUserSettings, saveUserSettings } from "../lib/userSettings";
import { formatDate } from "../lib/utils";

const SettingsPage = () => {
  const { user } = useAuth();

  const { themePreference, setThemePreference } = useTheme();

  const [defaultNotesView, setDefaultNotesView] = useState(
    () => getUserSettings(user?.id).defaultNotesView,
  );

  const handleDefaultViewChange = (event) => {
    const newValue = event.target.value;

    const saved = saveUserSettings(user.id, {
      defaultNotesView: newValue,
    });

    if (!saved) {
      toast.error("Unable to save your preference.");
      return;
    }

    setDefaultNotesView(newValue);
    toast.success("Dashboard preference saved.");
  };

  const handleThemeChange = (event) => {
    const newTheme = event.target.value;

    const saved = saveUserSettings(user.id, {
      theme: newTheme,
    });

    if (!saved) {
      toast.error("Unable to save your theme preference.");
      return;
    }

    setThemePreference(newTheme);
    toast.success("Theme preference saved.");
  };

  return (
    <main className="app-page">
      <div className="page-container max-w-4xl">
        <Link to="/" className="btn btn-ghost mb-6">
          <ArrowLeftIcon className="size-5" />
          Back to Notes
        </Link>

        <div className="mb-8 flex items-center gap-4">
          <div className="rounded-2xl bg-primary/10 p-3 text-primary">
            <SettingsIcon className="size-7" />
          </div>

          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>

            <p className="mt-1 text-base-content/60">
              Customize your ThinkBoard experience.
            </p>
          </div>
        </div>

        <section className="surface-card mb-5">
          <div className="mb-5 flex items-center gap-3">
            <UserRoundIcon className="size-5 text-primary" />
            <h2 className="text-lg font-bold">Account Information</h2>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-base-content/50">Email address</p>
              <p className="mt-1 font-medium">{user?.email}</p>
            </div>

            <div>
              <p className="text-sm text-base-content/50">Member since</p>
              <p className="mt-1 font-medium">
                {user?.createdAt
                  ? formatDate(new Date(user.createdAt))
                  : "Not available"}
              </p>
            </div>
          </div>
        </section>

        <section className="surface-card mb-5">
          <div className="mb-3 flex items-center gap-3">
            <PaletteIcon className="size-5 text-primary" />
            <h2 className="text-lg font-bold">Appearance</h2>
          </div>

          <p className="mb-4 text-sm text-base-content/60">
            Choose how ThinkBoard should look.
          </p>

          <div className="form-control max-w-sm">
            <label className="label" htmlFor="theme-preference">
              <span className="label-text font-medium">Theme</span>
            </label>

            <select
              id="theme-preference"
              className="select select-bordered w-full"
              value={themePreference}
              onChange={handleThemeChange}
            >
              <option value="system">System default</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          <p className="mt-3 text-xs text-base-content/50">
            System default follows your operating system's appearance setting.
          </p>
        </section>

        <section className="surface-card">
          <div className="mb-3 flex items-center gap-3">
            <LayoutDashboardIcon className="size-5 text-primary" />
            <h2 className="text-lg font-bold">Dashboard Preferences</h2>
          </div>

          <p className="mb-4 text-sm text-base-content/60">
            Choose which notes view should open when you visit your dashboard.
          </p>

          <div className="form-control max-w-sm">
            <label className="label" htmlFor="default-notes-view">
              <span className="label-text font-medium">
                Default dashboard view
              </span>
            </label>

            <select
              id="default-notes-view"
              className="select select-bordered w-full"
              value={defaultNotesView}
              onChange={handleDefaultViewChange}
            >
              <option value="all">All Notes</option>
              <option value="favorites">Favorites</option>
            </select>
          </div>

          <p className="mt-3 text-xs text-base-content/50">
            Preferences are stored in this browser for your account.
          </p>
        </section>
      </div>
    </main>
  );
};

export default SettingsPage;
