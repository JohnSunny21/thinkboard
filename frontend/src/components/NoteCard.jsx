import { PenSquareIcon, Trash2Icon, StarIcon } from "lucide-react";

import { Link } from "react-router";
import { useState } from "react";

import toast from "react-hot-toast";

import { formatDate } from "../lib/utils";
import api from "../lib/axios";
import { getApiErrorMessage } from "../lib/apiError";

const NoteCard = ({ note, setNotes, showFavoritesOnly = false }) => {
  const [deleting, setDeleting] = useState(false);
  const [updatingFavorite, setUpdatingFavorite] = useState(false);

  const handleFavorite = async () => {
    if (updatingFavorite) return;

    setUpdatingFavorite(true);

    try {
      const response = await api.patch(`/notes/${note._id}/favorite`, {
        isFavorite: !note.isFavorite,
      });

      const updatedNote = response.data;

      setNotes((previousNotes) => {
        // Remove the note from the current list when
        // it is unfavorite while viewing favorites only.
        if (showFavoritesOnly && !updatedNote.isFavorite) {
          return previousNotes.filter((item) => item._id !== note._id);
        }

        return previousNotes.map((item) =>
          item._id === note._id ? updatedNote : item,
        );
      });

      toast.success(
        updatedNote.isFavorite
          ? "Added to favorite"
          : "Removed from favorites.",
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to update favorite status."),
      );
    } finally {
      setUpdatingFavorite(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;

    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    setDeleting(true);

    try {
      await api.delete(`/notes/${note._id}`);

      setNotes((previousNotes) =>
        previousNotes.filter((item) => item._id !== note._id),
      );

      toast.success("Note deleted successfully.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete note."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article
      className="card bg-base-100 hover:shadow-lg transition-all duration-200
      border-t-4 border-solid border-[#00FF9D]"
    >
      <div className="card-body">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/note/${note._id}`}
            className="block min-w-0 flex-1"
            aria-label={`Open note: ${note.title}`}
          >
            <h3 className="card-title text-base-content">{note.title}</h3>
          </Link>

          <button
            type="button"
            onClick={handleFavorite}
            disabled={updatingFavorite}
            className="btn btn-ghost btn-sm btn-square"
            aria-label={
              note.isFavorite ? "Remove from favorites" : "Add to favorites"
            }
            aria-pressed={Boolean(note.isFavorite)}
          >
            {updatingFavorite ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <StarIcon
                className={`size-5 ${
                  note.isFavorite
                    ? "text-warning fill-warning"
                    : "text-base-content/50"
                }`}
              />
            )}
          </button>

          {/* PHASE 4 CHANGE END: Favorite button */}
        </div>

        <Link to={`/note/${note._id}`} className="block">
          <p className="text-base-content/70 line-clamp-3 whitespace-pre-wrap">
            {note.content}
          </p>
        </Link>

        <div className="card-actions justify-between items-center mt-4">
          <span className="text-sm text-base-content/60">
            {formatDate(new Date(note.createdAt))}
          </span>

          <div className="flex items-center gap-2">
            <Link
              to={`/note/${note._id}`}
              className="btn btn-ghost btn-xs"
              aria-label={`Edit note: ${note.title}`}
            >
              <PenSquareIcon className="size-4" />
            </Link>

            <button
              type="button"
              className="btn btn-ghost btn-xs text-error"
              onClick={handleDelete}
              disabled={deleting}
              aria-label={`Delete note: ${note.title}`}
            >
              {deleting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Trash2Icon className="size-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default NoteCard;
