import Note from "../models/Note.js";
import mongoose from "mongoose";

// Reusable validation for MongoDB document IDs. This ensures that any route expecting an ID receives a valid one, preventing unnecessary database queries and potential errors.
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Reusable input validation for create and update note operations. This ensures that the title and content are provided and not just empty strings, maintaining data integrity.
const validateNoteInput = (title, content) => {
  if (
    typeof title !== "string" ||
    typeof content !== "string" ||
    !title.trim() ||
    !content.trim()
  ) {
    return "Title and content are required and cannot be empty.";
  }

  if (title.trim().length > 150) {
    return "Title cannot exceed 150 characters.";
  }

  if (content.trim().length > 50000) {
    return "Content cannot exceed 50000 characters.";
  }

  return null; // No validation errors
};

export const getAllNotes = async (req, res, next) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 }); // -1 for descending order . to get the latest note first.

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    console.error(`Error in getAllNotes: ${error.message}`);
    // Forward unexpected errors to the centralized error handling middleware for consistent error responses across the application.
    return next(error);
  }
};

export const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    const validateError = validateNoteInput(title, content);

    if (validateError) {
      return res.status(400).json({
        success: false,
        message: validateError,
      });
    }

    const newNote = await Note.create({
      title: title.trim(),
      content: content.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Note created Successfully",
      data: newNote,
    });
  } catch (error) {
    console.error(`Error in createNote: ${error.message}`);
    return next(error); // Forward unexpected errors to the centralized error handling middlewar for consistent error responses across the application.
  }
};

export const getNoteById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check the ID before passing it to mongoose to avoid unnecessary database queries and potential errors.
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID format.",
      });
    }

    const note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: `Note with ID ${id} not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      data: note,
    });
  } catch (error) {
    console.error(`Error in getNoteById: ${error.message}`);
    return next(error);
  }
};

export const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID.",
      });
    }

    const validationError = validateNoteInput(title, content);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }
    const updatedNote = await Note.findByIdAndUpdate(
      id,
      {
        title: title.trim(),
        content: content.trim(),
      },
      {
        // Return the updated document instead of the old document
        new: true,

        // Run Mongoose schema validators during updates.
        runValidators: true,
      },
    );

    if (!updatedNote) {
      return res.status(404).json({
        success: false,
        message: "Note not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Updated note with Id: ${id}`,
      date: updatedNote,
    });
  } catch (error) {
    console.error(`Error in updateNote: ${error.message}`);
    return next(error);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID.",
      });
    }

    const deletedNote = await Note.findByIdAndDelete(id);

    if (!deleteNote) {
      return res.status(404).json({
        success: false,
        message: "Note not found.",
      });
    }
    // 204 means success with no response body.
    return res.status(204).send();
  } catch (error) {
    console.error(`Error in deleteNote: ${error.message}`);
    return next(error);
  }
};
