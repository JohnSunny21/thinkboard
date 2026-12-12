import { useState } from "react";

import { Link } from "react-router";
import { ArrowLeftIcon, SettingsIcon } from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

import { getUserSettings, saveUserSettings } from "../lib/userSettings";

import { formatDate } from "../lib/utils";

// PHASE 4 CHANGE START: Settings page

const SettingsPage = () => {
  const { user } = useAuth();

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

    toast.success("Preference saved successfully.");
  };

  return (
    <main className="min-h-screen bg-base-200">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/" className="btn btn-ghost mb-6">
          <ArrowLeftIcon className="size-5" />
          Back to Notes
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <SettingsIcon className="size-8 text-primary" />

          <div>
            <h1 className="text-3xl font-bold">Settings</h1>

            <p className="text-base-content/60">
              Manage your ThinkBoard preferences.
            </p>
          </div>
        </div>

        {/* PHASE 4 CHANGE START: Account information */}

        <section className="card bg-base-100 shadow-sm mb-6">
          <div className="card-body">
            <h2 className="card-title">Account Information</h2>

            <div className="divider my-1" />

            <div className="space-y-4">
              <div>
                <p className="text-sm text-base-content/60">Email address</p>

                <p className="font-medium">{user?.email}</p>
              </div>

              <div>
                <p className="text-sm text-base-content/60">Member since</p>

                <p className="font-medium">
                  {user?.createdAt
                    ? formatDate(new Date(user.createdAt))
                    : "Not available"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PHASE 4 CHANGE END: Account information */}

        {/* PHASE 4 CHANGE START: Dashboard preferences */}

        <section className="card bg-base-100 shadow-sm">
          <div className="card-body">
            <h2 className="card-title">Dashboard Preferences</h2>

            <p className="text-sm text-base-content/60">
              Choose which notes view should open when you visit your dashboard.
            </p>

            <div className="form-control mt-3">
              <label className="label" htmlFor="default-notes-view">
                <span className="label-text">Default dashboard view</span>
              </label>

              <select
                id="default-notes-view"
                className="select select-bordered w-full max-w-sm"
                value={defaultNotesView}
                onChange={handleDefaultViewChange}
              >
                <option value="all">All Notes</option>

                <option value="favorites">Favorites</option>
              </select>
            </div>

            <p className="text-xs text-base-content/50 mt-2">
              This preference is saved in this browser for your account.
            </p>
          </div>
        </section>

        {/* PHASE 4 CHANGE END: Dashboard preferences */}
      </div>
    </main>
  );
};

// PHASE 4 CHANGE END: Settings page

export default SettingsPage;
