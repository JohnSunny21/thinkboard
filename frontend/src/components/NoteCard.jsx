import { PenSquareIcon, Trash2Icon, StarIcon, CalendarDaysIcon } from "lucide-react";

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
    <article className="note-card group">
      <div className="flex items-start justify-between gap-3">
        <Link
          to={`/note/${note._id}`}
          className="min-w-0 flex-1"
          aria-label={`Open note: ${note.title}`}
        >
          <h3 className="line-clamp-2 text-lg font-bold leading-snug transition-colors group-hover:text-primary">
            {note.title}
          </h3>
        </Link>

        <button
          type="button"
          onClick={handleFavorite}
          disabled={updatingFavorite}
          className="btn btn-ghost btn-square btn-sm shrink-0"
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
                  ? "fill-warning text-warning"
                  : "text-base-content/40"
              }`}
            />
          )}
        </button>
      </div>

      <Link to={`/note/${note._id}`} className="block flex-1">
        <p className="mt-3 line-clamp-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-base-content/65">
          {note.content}
        </p>
      </Link>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-base-300 pt-4">
        <span className="flex items-center gap-2 text-xs text-base-content/50">
          <CalendarDaysIcon className="size-4" />
          {formatDate(new Date(note.createdAt))}
        </span>

        <div className="flex items-center gap-1">
          <Link
            to={`/note/${note._id}`}
            className="btn btn-ghost btn-square btn-sm"
            aria-label={`Edit note: ${note.title}`}
          >
            <PenSquareIcon className="size-4" />
          </Link>

          <button
            type="button"
            className="btn btn-ghost btn-square btn-sm text-error"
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
    </article>
  );
};

export default NoteCard;
