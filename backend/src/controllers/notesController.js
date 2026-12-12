import Note from "../models/Note.js";
import mongoose from "mongoose";

// Reusable validation for MongoDB document IDs. This ensures that any route expecting an ID receives a valid one, preventing unnecessary database queries and potential errors.
// const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const isValidNoteId = (id) => mongoose.isObjectIdOrHexString(id);

// Reusable input validation for create and update note operations. This ensures that the title and content are provided and not just empty strings, maintaining data integrity.
const validateNoteInput = (body = {}) => {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";

  const errors = {};

  if (!title) errors.title = "Title is required.";
  else if (title.length > 150) {
    errors.title = "Title cannot exceed 150 characters.";
  }

  if (!content) errors.content = "Content is required.";
  else if (content.length > 50_000) {
    errors.content = "Content cannot exceed 50,000 characters.";
  }

  return { title, content, errors };
};

// GET ALL NOTES
export const getAllNotes = async (req, res, next) => {
  try {
    const { search, favorite } = req.query;

    // Always restrict results to the authenticated user.
    const filter = {
      owner: req.user.id,
    };

    // Filter favorites only when explicitly requested.
    if (favorite === "true") {
      filter.isFavorite = true;
    }

    // Search note titles and content.
    if (typeof search === "string" && search.trim()) {
      // Prevent excessively long search queries.
      const searchTerm = search.trim().slice(0, 100);

      // Escape regular-expression special characters.
      const escapedSearch = searchTerm.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        {
          title: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          content: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ];
    }

    const notes = await Note.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json(notes);
  } catch (error) {
    console.error(`Error in getAllNotes: ${error.message}`);
    return next(error);
  }
};


// CREATE NOTE
export const createNote = async (req, res, next) => {
  try {
    const { title, content, errors } = validateNoteInput(req.body);

    if (Object.keys(errors).length) {
      return res.status(400).json({
        message: "Please correct the note details.",
        errors,
      });
    }

    // Attach the authenticated user's ID as the note owner.
    // Never accept owner from the frontend request body.

    const savedNote = await Note.create({
      title,
      content,
      owner: req.user.id,
    });

    return res.status(201).json(savedNote);
  } catch (error) {
    console.error(`Error in createNote: ${error.message}`);
    return next(error); // Forward unexpected errors to the centralized error handling middlewar for consistent error responses across the application.
  }
};

// GET NOTE BY ID
export const getNoteById = async (req, res, next) => {
  if (!isValidNoteId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid note ID.",
    });
  }

  try {
    // Match both the note ID and its owner.
    // Another user's note will behave as not found.
    const note = await Note.findOne({
      _id: req.params.id,
      owner: req.user.id,
    }).lean();

    if (!note) {
      return res.status(404).json({
        message: `Note with ID ${req.params.id} not found.`,
      });
    }

    return res.status(200).json(note);
  } catch (error) {
    console.error(`Error in getNoteById: ${error.message}`);
    return next(error);
  }
};

// UPDATE NOTE-
export const updateNote = async (req, res, next) => {
  if (!isValidNoteId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid NOTE ID.",
    });
  }

  try {
    const { title, content, errors } = validateNoteInput(req.body);

    if (Object.keys(errors).length) {
      return res.status(400).json({
        message: "Please correct the note details.",
        errors,
      });
    }

    // A user can update only their own note.
    const updatedNote = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
      },
      { title, content },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedNote) {
      return res.status(404).json({
        message: "Note not found.",
      });
    }

    return res.status(200).json(updatedNote);
  } catch (error) {
    console.error(`Error in updateNote: ${error.message}`);
    return next(error);
  }
};




// TOGGLE NOTE FAVORITE STATUS
export const toggleFavorite = async (req, res, next) => {
  const { id } = req.params;
  const { isFavorite } = req.body;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      message: "Invalid note ID.",
    });
  }

  if (typeof isFavorite !== "boolean") {
    return res.status(400).json({
      message: "isFavorite must be a boolean.",
    });
  }

  try {
    const updatedNote = await Note.findOneAndUpdate(
      {
        _id: id,
        owner: req.user.id,
      },
      {
        $set: { isFavorite },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedNote) {
      return res.status(404).json({
        message: "Note not found.",
      });
    }

    return res.status(200).json(updatedNote);
  } catch (error) {
    console.error(`Error in toggleFavorite: ${error.message}`);
    return next(error);
  }
};




// DELETE NOTE
export const deleteNote = async (req, res, next) => {
  if (!isValidNoteId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid note ID.",
    });
  }

  try {
    // A user can delete only their own note.
    const deletedNote = await Note.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!deletedNote) {
      return res.status(404).json({
        message: "Note not found.",
      });
    }
    // 204 means success with no response body.
    return res.status(204).end();
  } catch (error) {
    console.error(`Error in deleteNote: ${error.message}`);
    return next(error);
  }
};
