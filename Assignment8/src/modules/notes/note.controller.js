import { Router } from "express";
import {
  createNote,
  updateNote,
  replaceNote,
  updateAllTitles,
  deleteNote,
  paginateSort,
  getNoteById,
  getNoteByContent,
  getNotesWithUser,
  aggregateNotes,
  deleteAllNotes,
} from "./note.service.js";

const router = Router();

router.post("/", createNote);
router.patch("/all", updateAllTitles);
router.get("/paginate-sort", paginateSort);
router.get("/note-by-content", getNoteByContent);
router.get("/note-with-user", getNotesWithUser);
router.get("/aggregate", aggregateNotes);
router.put("/replace/:noteId", replaceNote);
router.delete("/", deleteAllNotes);
router.patch("/:noteId", updateNote);
router.delete("/:noteId", deleteNote);
router.get("/:noteId", getNoteById);

export default router;
