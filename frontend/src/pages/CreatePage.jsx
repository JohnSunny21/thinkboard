
import { ArrowLeftIcon, FilePlus2Icon } from "lucide-react";

import { useState } from "react";
import toast from "react-hot-toast";

import { Link, useNavigate } from "react-router";

import api from "../lib/axios";
import { getApiErrorMessage } from "../lib/apiError";

import Navbar from "../components/Navbar";
import MarkdownEditor from "../components/MarkdownEditor";

const CreatePage = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/notes", {
        title: title.trim(),
        content: content.trim(),
      });

      toast.success("Note created successfully!");
      navigate("/");
    } catch (error) {
      console.error("Error creating note:", error);

      if (error.response?.status === 429) {
        toast.error("Slow down! You're creating notes too fast.", {
          duration: 4000,
        });
      } else {
        toast.error(getApiErrorMessage(error, "Failed to create note."));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-page">
      <Navbar />

      <main className="page-container max-w-3xl">
        <Link to="/" className="btn btn-ghost mb-6">
          <ArrowLeftIcon className="size-5" />
          Back to Notes
        </Link>

        <div className="mb-6">
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <FilePlus2Icon className="size-6" />
            </div>

            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                Capture an idea
              </p>

              <h1 className="text-3xl font-extrabold tracking-tight">
                Create a Note
              </h1>
            </div>
          </div>

          <p className="mt-2 text-base-content/60">
            Write something worth remembering.
          </p>
        </div>

        <section className="surface-card">
          <form onSubmit={handleSubmit}>
            <div className="form-control mb-5">
              <label className="label" htmlFor="note-title">
                <span className="label-text font-semibold">Title</span>
              </label>

              <input
                id="note-title"
                type="text"
                placeholder="Give your note a title..."
                className="input input-bordered w-full"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={150}
                required
                disabled={loading}
              />
            </div>

            <div className="form-control mb-6">
              <label className="label" htmlFor="note-content">
                <span className="label-text font-semibold">Content</span>
              </label>

              <MarkdownEditor
                id="note-content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Start writing your note using Markdown..."
                disabled={loading}
              />
            </div>

            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <Link
                to="/"
                className={`btn btn-ghost ${loading ? "pointer-events-none opacity-50" : ""}`}
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    Creating...
                  </>
                ) : (
                  "Create Note"
                )}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default CreatePage;
