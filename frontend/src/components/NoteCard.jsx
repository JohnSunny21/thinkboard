import { PenSquareIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";
import { useState } from "react";
import toast from "react-hot-toast";

import { formatDate } from "../lib/utils";
import api from "../lib/axios";

const NoteCard = ({ note, setNotes }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (e) => {
    e.preventDefault(); // get rid of the navigation behaviour
    e.stopPropagation();

    if (!window.confirm("Are you sure you want to delete this note?")) return;

    setDeleting(true);

    try {
      await api.delete(`/notes/${note._id}`);

      setNotes((prevNotes) =>
        prevNotes.filter((item) => item._id !== note._id),
      ); // get rid of the deleted one
      toast.success("Note deleted successfully");
    } catch (error) {
      console.log("Error in handleDelete", error);

      toast.error(error.response?.date?.message || "Failed to delete note");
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
        {/* 
            Only the note content is a navigation link.
            The delete button is a separate interactive element. */}
        <Link
          to={`/note/${note._id}`}
          className="block"
          aria-label={`Open note: ${note.title}`}
        >
          <h3 className="card-title text-base-content">{note.title}</h3>

          <p className="text-base-content/70 line-clamp-3">{note.content}</p>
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
              <Trash2Icon className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
export default NoteCard;
