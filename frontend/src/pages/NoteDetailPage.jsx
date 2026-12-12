import { useEffect, useState, useCallback, useRef } from "react";

import { Link, useNavigate, useParams } from "react-router";

import { ArrowLeftIcon, Trash2Icon } from "lucide-react";

import toast from "react-hot-toast";

import api from "../lib/axios";
import FullPageLoader from "../components/FullPageLoader";
import MarkdownEditor from "../components/MarkdownEditor";
import { getApiErrorMessage } from "../lib/apiError";

const NoteDetailPage = () => {
  const [note, setNote] = useState(null);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [fetchError, setFetchError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // PHASE 4 CHANGE START: Autosave state

  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState("saved");

  const saveTimerRef = useRef(null);
  const savingRef = useRef(false);

  // PHASE 4 CHANGE END: Autosave state

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const controller = new AbortController();

    const fetchNote = async () => {
      setLoading(true);
      setFetchError(null);
      setNote(null);

      // PHASE 4 CHANGE START: Reset autosave state on note load
      setIsDirty(false);
      setSaveStatus("saved");
      // PHASE 4 CHANGE END: Reset autosave state on note load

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

  // PHASE 4 CHANGE START: Autosave implementation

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

  // PHASE 4 CHANGE END: Autosave implementation

  const handleDelete = async () => {
    const confirmMessage = isDirty
    ? "You have unsaved changes. Delete this note anyway?"
    : "Are you sure you want to delete this note?";

    if(!window.confirm(confirmMessage)){
      return;
    }


    

    if (deleting) return;

    // PHASE 4 CHANGE START: Prevent deleting during autosave
    if (savingRef.current) {
      toast.error("Please wait until the note is saved.");
      return;
    }



    // PHASE 4 CHANGE END: Prevent deleting during autosave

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
      <div className="min-h-screen bg-base-200 flex flex-col items-center justify-center gap-4 p-4">
        <h2 className="text-xl font-semibold">Note not found</h2>

        <p className="text-base-content/60">
          This note may have been deleted or may not be available.
        </p>

        <Link to="/" className="btn btn-primary">
          Back to Notes
        </Link>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="min-h-screen bg-base-200 flex flex-col items-center justify-center gap-4 p-4">
        <h2 className="text-xl font-semibold">Unable to load note</h2>

        <p className="text-base-content/60 text-center">{fetchError}</p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setRetryCount((previous) => previous + 1)}
        >
          Try Again
        </button>

        <Link to="/" className="link link-primary">
          Back to Notes
        </Link>
      </div>
    );
  }

  if (!note) {
    return null;
  }

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <Link to="/" className="btn btn-primary">
              <ArrowLeftIcon className="size-5" />
              Back to Notes
            </Link>

            <button
              type="button"
              onClick={handleDelete}
              className="btn btn-error btn-outline"
              disabled={deleting || saveStatus === "saving"}
            >
              {deleting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <Trash2Icon className="size-5" />
              )}

              {deleting ? "Deleting..." : "Delete Note"}
            </button>
          </div>

          <div className="card bg-base-100">
            <div className="card-body">
              <div className="form-control mb-4">
                <label className="label" htmlFor="edit-note-title">
                  <span className="label-text">Title</span>
                </label>

                <input
                  id="edit-note-title"
                  type="text"
                  className="input input-bordered"
                  value={note.title}
                  maxLength={150}
                  disabled={deleting || saveStatus === "saving"}
                  onChange={(event) =>
                    handleNoteChange("title", event.target.value)
                  }
                />
              </div>

              <div className="form-control mb-4">
                <label className="label" htmlFor="edit-note-content">
                  <span className="label-text">Content</span>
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

              {/* PHASE 4 CHANGE START: Autosave status */}

              <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                <div
                  className="text-sm text-base-content/60"
                  role="status"
                  aria-live="polite"
                >
                  {saveStatus === "saved" && "✓ All changes saved"}

                  {saveStatus === "pending" && "Waiting to save..."}

                  {saveStatus === "saving" && "Saving changes..."}

                  {saveStatus === "error" && (
                    <span className="text-error">
                      Save failed. Please retry.
                    </span>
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

              {/* PHASE 4 CHANGE END: Autosave status */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteDetailPage;
