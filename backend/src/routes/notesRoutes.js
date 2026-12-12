import express from "express";
import {
  getAllNotes,
  createNote,
  updateNote,
  deleteNote,
  getNoteById,
  toggleFavorite,
} from "../controllers/notesController.js";

import authMiddleware from "../middlewares/authMiddleware.js";



const router = express.Router();



/**
 * instead of writing:
 * 
 * router.get("/", authMiddleware, getAllNotes);
 * router.post("/", authMiddleware, createNote);
 * router.get("/:id", authMiddleware, getNoteById);
 * 
 * we can use: 
 * router.use(authMiddleware);
 * 
 * 
 * Every route declared after that line will pass through the middleware.
 * This reduces repitition and makes it harder to accidentally leave one CRUD endpoint unprotected.
 */
// Every route below this line requires authentication.
// This protects all note CRUD endpoints.


router.use(authMiddleware);


router.get("/", getAllNotes);

router.post("/", createNote);

router.get("/:id", getNoteById);

router.put("/:id", updateNote);

router.patch("/:id/favorite", toggleFavorite);

router.delete("/:id", deleteNote);


export default router;
