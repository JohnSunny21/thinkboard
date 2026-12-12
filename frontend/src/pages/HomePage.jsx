import { useState, useEffect } from "react";
import {
  SearchIcon,
  XIcon,
  NotebookPenIcon,
  StarIcon,
  LayoutGridIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";
import RateLimitedUI from "../components/RateLimitedUI";
import NoteCard from "../components/NoteCard";
import NotesNotFound from "../components/NotesNotFound";
import FullPageLoader from "../components/FullPageLoader";

import { useAuth } from "../context/AuthContext";
import { getUserSettings } from "../lib/userSettings";

import api from "../lib/axios";
import { getApiErrorMessage } from "../lib/apiError";

const HomePage = () => {
  const { user } = useAuth();

  const [isRateLimited, setIsRateLimited] = useState(false);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [view, setView] = useState(
    () => getUserSettings(user?.id).defaultNotesView,
  );

  useEffect(() => {
    const controller = new AbortController();

    // Debounce requests so we don't call the API on every keystroke.
    const timer = setTimeout(async () => {
      setLoading(true);
      setLoadError(false);
      setIsRateLimited(false);

      try {
        const response = await api.get("/notes", {
          params: {
            search: searchTerm.trim() || undefined,
            favorite: view === "favorites" ? "true" : undefined,
          },
          signal: controller.signal,
        });

        setNotes(response.data);
      } catch (error) {
        if (error.code === "ERR_CANCELED" || controller.signal.aborted) {
          return;
        }

        if (error.response?.status === 429) {
          setIsRateLimited(true);
        } else if (error.response?.status === 401) {
          // Axios and AuthContext handle invalid sessions.
        } else {
          setLoadError(true);

          toast.error(getApiErrorMessage(error, "Failed to load notes."));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm, view]);

  const isFiltering = searchTerm.trim().length > 0 || view === "favorites";

  const favoriteCount = notes.filter((note) => note.isFavorite).length;

  return (
    <div className="app-page">
      <Navbar />

      <main className="page-container">
        {/* Dashboard heading */}
        <section className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">
              Your personal workspace
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your Notes
            </h1>

            <p className="mt-2 text-base-content/60">
              Capture ideas, organize thoughts, and keep moving.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <NotebookPenIcon className="size-5" />
            </div>

            <div>
              <p className="text-2xl font-bold tabular-nums">
                {loading ? "—" : notes.length}
              </p>
              <p className="text-xs text-base-content/60">Notes shown</p>
            </div>
          </div>
        </section>
        {/*  Dashboard heading */}

        {isRateLimited && <RateLimitedUI />}

        {/* Search and filter toolbar */}
        <section className="mb-6 rounded-2xl border border-base-300 bg-base-100 p-3 shadow-sm sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-base-content/40" />

              <input
                type="search"
                placeholder="Search notes by title or content..."
                className="input input-bordered w-full pl-10 pr-10"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search notes"
              />

              {searchTerm && (
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  <XIcon className="size-5 text-base-content/50" />
                </button>
              )}
            </div>

            <div className="join w-full lg:w-auto">
              <button
                type="button"
                className={`join-item btn flex-1 lg:flex-none ${
                  view === "all" ? "btn-primary" : "btn-ghost"
                }`}
                onClick={() => setView("all")}
                aria-pressed={view === "all"}
              >
                <LayoutGridIcon className="size-4" />
                All Notes
              </button>

              <button
                type="button"
                className={`join-item btn flex-1 lg:flex-none ${
                  view === "favorites" ? "btn-primary" : "btn-ghost"
                }`}
                onClick={() => setView("favorites")}
                aria-pressed={view === "favorites"}
              >
                <StarIcon className="size-4" />
                Favorites
              </button>
            </div>
          </div>
        </section>
        {/*Search and filter toolbar */}

        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">
            {view === "favorites" ? "Favorite Notes" : "All Notes"}
          </h2>

          {!loading && !loadError && (
            <span className="text-sm text-base-content/50">
              {notes.length} {notes.length === 1 ? "note" : "notes"}
            </span>
          )}
        </div>

        {loading && <FullPageLoader message="Loading your notes..." />}

        {!loading && loadError && (
          <div className="surface-card py-12 text-center">
            <h2 className="text-xl font-semibold">Unable to load your notes</h2>

            <p className="mt-2 text-base-content/60">
              Please refresh the page and try again.
            </p>
          </div>
        )}

        {!loading &&
          !loadError &&
          notes.length === 0 &&
          !isRateLimited &&
          !isFiltering && <NotesNotFound />}

        {!loading &&
          !loadError &&
          notes.length === 0 &&
          !isRateLimited &&
          isFiltering && (
            <div className="surface-card py-16 text-center">
              <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <SearchIcon className="size-6" />
              </div>

              <h2 className="text-xl font-semibold">No matching notes found</h2>

              <p className="mt-2 text-base-content/60">
                Try another search term or switch to All Notes.
              </p>

              <button
                type="button"
                className="btn btn-primary mt-5"
                onClick={() => {
                  setSearchTerm("");
                  setView("all");
                }}
              >
                Clear Filters
              </button>
            </div>
          )}

        {!loading && !loadError && notes.length > 0 && !isRateLimited && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {notes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                setNotes={setNotes}
                showFavoritesOnly={view === "favorites"}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default HomePage;

/**
 *
 * The AbortController :
 *
 * Suppose a user opens the homepage and the notes request starts.
 * Before the request finishes, the user navigates away.
 * The request is no longer needed.
 * AbortController allows us to cancel it when the component unmounts.
 * This prevents unnecesssary work and avoids attempting to update a component after it has
 * been removed.
 *
 *
 */
