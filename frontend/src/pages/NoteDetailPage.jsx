import { useEffect, useState, useCallback, useRef } from "react";

import { Link, useNavigate, useParams } from "react-router";

import { ArrowLeftIcon, Trash2Icon, FilePenLineIcon } from "lucide-react";

import toast from "react-hot-toast";

import api from "../lib/axios";
import FullPageLoader from "../components/FullPageLoader";
import MarkdownEditor from "../components/MarkdownEditor";
import Navbar from "../components/Navbar";

import { getApiErrorMessage } from "../lib/apiError";

const NoteDetailPage = () => {
  const [note, setNote] = useState(null);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [fetchError, setFetchError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState("saved");

  const saveTimerRef = useRef(null);
  const savingRef = useRef(false);

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const controller = new AbortController();

    const fetchNote = async () => {
      setLoading(true);
      setFetchError(null);
      setNote(null);

      setIsDirty(false);
      setSaveStatus("saved");

      try {
        const response = await api.get(`/notes/${id}`, {
          signal: controller.signal,
        });

        setNote(response.data);
      } catch (error) {
        if (error.code === "ERR_CANCELED" || controller.signal.aborted) {
          return;
        }

        if (error.response?.status === 401) {
          return;
        }

        if (error.response?.status === 404) {
          setFetchError("not-found");
        } else {
          setFetchError(getApiErrorMessage(error, "Failed to load this note."));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchNote();

    return () => {
      controller.abort();
    };
  }, [id, retryCount]);

  const saveNote = useCallback(
    async (noteToSave) => {
      if (!noteToSave || savingRef.current) return;

      savingRef.current = true;
      setSaveStatus("saving");

      try {
        await api.put(`/notes/${id}`, {
          title: noteToSave.title.trim(),
          content: noteToSave.content.trim(),
        });

        setIsDirty(false);
        setSaveStatus("saved");
      } catch (error) {
        setSaveStatus("error");

        toast.error(getApiErrorMessage(error, "Unable to save your changes."));
      } finally {
        savingRef.current = false;
      }
    },
    [id],
  );

  useEffect(() => {
    if (!note || !isDirty || loading) return;

    setSaveStatus("pending");

    saveTimerRef.current = setTimeout(() => {
      saveNote(note);
    }, 10000);

    return () => {
      clearTimeout(saveTimerRef.current);
    };
  }, [note, isDirty, loading, saveNote]);

  const handleSaveNow = () => {
    if (!note || !isDirty || savingRef.current) return;

    clearTimeout(saveTimerRef.current);

    saveNote(note);
  };

  const handleNoteChange = (field, value) => {
    setNote((previousNote) => ({
      ...previousNote,
      [field]: value,
    }));

    setIsDirty(true);
  };

  const handleDelete = async () => {
    if (deleting) return;

    if (savingRef.current) {
      toast.error("Please wait until the note is saved.");
      return;
    }

    const confirmMessage = isDirty
      ? "You have unsaved changes. Delete this note anyway?"
      : "Are you sure you want to delete this note?";

    if (!window.confirm(confirmMessage)) {
      return;
    }

    setDeleting(true);

    try {
      await api.delete(`/notes/${id}`);

      toast.success("Note deleted successfully.");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete note."));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <FullPageLoader message="Loading note..." />;
  }

  if (fetchError === "not-found") {
    return (
      <div className="app-page">
        <Navbar />

        <main className="page-container flex flex-col items-center justify-center py-20 text-center">
          <h2 className="text-2xl font-bold">Note not found</h2>

          <p className="mt-2 text-base-content/60">
            This note may have been deleted or may not be available.
          </p>

          <Link to="/" className="btn btn-primary mt-5">
            Back to Notes
          </Link>
        </main>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="app-page">
        <Navbar />

        <main className="page-container flex flex-col items-center justify-center py-20 text-center">
          <h2 className="text-2xl font-bold">Unable to load note</h2>

          <p className="mt-2 text-base-content/60">{fetchError}</p>

          <button
            type="button"
            className="btn btn-primary mt-5"
            onClick={() => setRetryCount((previous) => previous + 1)}
          >
            Try Again
          </button>

          <Link to="/" className="link link-primary mt-4">
            Back to Notes
          </Link>
        </main>
      </div>
    );
  }

  if (!note) return null;

  return (
    <div className="app-page">
      <Navbar />

      <main className="page-container max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="btn btn-ghost">
            <ArrowLeftIcon className="size-5" />
            Back to Notes
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            className="btn btn-error btn-outline btn-sm"
            disabled={deleting || saveStatus === "saving"}
          >
            {deleting ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <Trash2Icon className="size-4" />
            )}

            {deleting ? "Deleting..." : "Delete Note"}
          </button>
        </div>

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <FilePenLineIcon className="size-6" />
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
              Your workspace
            </p>

            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Edit Note
            </h1>
          </div>
        </div>

        <section className="surface-card">
          <div className="form-control mb-5">
            <label className="label" htmlFor="edit-note-title">
              <span className="label-text font-semibold">Title</span>
            </label>

            <input
              id="edit-note-title"
              type="text"
              className="input input-bordered w-full"
              value={note.title}
              maxLength={150}
              disabled={deleting || saveStatus === "saving"}
              onChange={(event) =>
                handleNoteChange("title", event.target.value)
              }
            />
          </div>

          <div className="form-control">
            <label className="label" htmlFor="edit-note-content">
              <span className="label-text font-semibold">Content</span>
            </label>

            <MarkdownEditor
              id="edit-note-content"
              value={note.content}
              onChange={(event) =>
                handleNoteChange("content", event.target.value)
              }
              placeholder="Write your note using Markdown..."
              disabled={deleting || saveStatus === "saving"}
            />
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-base-300 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div
              className="text-sm text-base-content/60"
              role="status"
              aria-live="polite"
            >
              {saveStatus === "saved" && "✓ All changes saved"}

              {saveStatus === "pending" && "Waiting to save..."}

              {saveStatus === "saving" && "Saving changes..."}

              {saveStatus === "error" && (
                <span className="text-error">Save failed. Please retry.</span>
              )}
            </div>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveNow}
              disabled={!isDirty || saveStatus === "saving" || deleting}
            >
              {saveStatus === "saving" ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Saving...
                </>
              ) : saveStatus === "error" ? (
                "Retry Save"
              ) : (
                "Save Now"
              )}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default NoteDetailPage;
