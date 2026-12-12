import { useState, useEffect } from "react";
import { SearchIcon, XIcon } from "lucide-react";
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
    () => getUserSettings(user?.id).defaultNotesView
  )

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

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />

      {isRateLimited && <RateLimitedUI />}

      <main className="max-w-7xl mx-auto p-4 mt-6">
        <section className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-base-content/50" />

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

          <div className="join">
            <button
              type="button"
              className={`join-item btn ${
                view === "all" ? "btn-primary" : "btn-outline"
              }`}
              onClick={() => setView("all")}
              aria-pressed={view === "all"}
            >
              All Notes
            </button>

            <button
              type="button"
              className={`join-item btn ${
                view === "favorites" ? "btn-primary" : "btn-outline"
              }`}
              onClick={() => setView("favorites")}
              aria-pressed={view === "favorites"}
            >
              Favorites
            </button>
          </div>
        </section>

        {loading && <FullPageLoader message="Loading your notes..." />}

        {!loading && loadError && (
          <div className="text-center py-10">
            <h2 className="text-xl font-semibold">Unable to load your notes</h2>

            <p className="text-base-content/60 mt-2">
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
            <div className="text-center py-16">
              <h2 className="text-xl font-semibold">No matching notes found</h2>

              <p className="text-base-content/60 mt-2">
                Try another search term or switch to All Notes.
              </p>

              <button
                type="button"
                className="btn btn-primary mt-4"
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
