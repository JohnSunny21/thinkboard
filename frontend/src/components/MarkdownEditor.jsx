import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const MarkdownEditor = ({
  id,
  value,
  onChange,
  placeholder = "Write your note...",
  disabled = false,
}) => {
  const [mode, setMode] = useState("write");

  return (
    <div className="border border-base-300 rounded-lg overflow-hidden">
      {/* PHASE 4 CHANGE START: Markdown editor */}

      <div className="flex items-center gap-2 p-2 border-b border-base-300">
        <button
          type="button"
          className={`btn btn-sm ${
            mode === "write" ? "btn-primary" : "btn-ghost"
          }`}
          onClick={() => setMode("write")}
          disabled={disabled}
        >
          Write
        </button>

        <button
          type="button"
          className={`btn btn-sm ${
            mode === "preview" ? "btn-primary" : "btn-ghost"
          }`}
          onClick={() => setMode("preview")}
        >
          Preview
        </button>

        <span className="ml-auto text-xs text-base-content/50">
          Markdown supported
        </span>
      </div>

      {mode === "write" ? (
        <textarea
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={50000}
          className="textarea textarea-ghost w-full min-h-64 rounded-none focus:outline-none resize-y"
        />
      ) : (
        <div className="markdown-preview min-h-64 p-4 break-words">
          {value.trim() ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
          ) : (
            <p className="text-base-content/50 italic">
              Nothing to preview yet.
            </p>
          )}
        </div>
      )}

      {/* PHASE 4 CHANGE END: Markdown editor */}
    </div>
  );
};

export default MarkdownEditor;
