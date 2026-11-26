import mongoose from "mongoose";
import Note from "../../DB/models/note.model.js";
import User from "../../DB/models/user.model.js";

const getOwnedNote = async (noteId, userId, res) => {
  const note = await Note.findById(noteId);
  if (!note) {
    res.status(404).json({ message: "Note not found" });
    return null;
  }
  if (note.userId.toString() !== userId) {
    res.status(403).json({ message: "You are not the owner" });
    return null;
  }
  return note;
};

export const createNote = async (req, res) => {
  const userId = req.query.id;
  const { title, content } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  await Note.create({ title, content, userId });

  res.status(201).json({ message: "Note created" });
};

export const updateNote = async (req, res) => {
  const note = await getOwnedNote(req.params.noteId, req.query.id, res);
  if (!note) return;

  const { title, content } = req.body;
  const data = {};
  if (title !== undefined) data.title = title;
  if (content !== undefined) data.content = content;

  const updatedNote = await Note.findByIdAndUpdate(note._id, data, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ message: "updated", note: updatedNote });
};

export const replaceNote = async (req, res) => {
  const note = await getOwnedNote(req.params.noteId, req.query.id, res);
  if (!note) return;

  const { title, content, userId } = req.body;

  const replacedNote = await Note.findOneAndReplace(
    { _id: note._id },
    { title, content, userId, createdAt: note.createdAt },
    { new: true, runValidators: true }
  );

  res.status(200).json(replacedNote);
};

export const updateAllTitles = async (req, res) => {
  const result = await Note.updateMany(
    { userId: req.query.id },
    { title: req.body.title },
    { runValidators: true }
  );

  if (result.matchedCount === 0) {
    return res.status(404).json({ message: "No note found" });
  }

  res.status(200).json({ message: "All notes updated" });
};

export const deleteNote = async (req, res) => {
  const note = await getOwnedNote(req.params.noteId, req.query.id, res);
  if (!note) return;

  const deletedNote = await Note.findByIdAndDelete(note._id);

  res.status(200).json({ message: "deleted", note: deletedNote });
};

export const paginateSort = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.max(parseInt(req.query.limit) || 10, 1);

  const notes = await Note.find({ userId: req.query.id })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.status(200).json(notes);
};

export const getNoteById = async (req, res) => {
  const note = await getOwnedNote(req.params.noteId, req.query.id, res);
  if (!note) return;

  res.status(200).json(note);
};

export const getNoteByContent = async (req, res) => {
  const note = await Note.findOne({
    userId: req.query.id,
    content: req.query.content,
  });

  if (!note) {
    return res.status(404).json({ message: "No note found" });
  }

  res.status(200).json(note);
};

export const getNotesWithUser = async (req, res) => {
  const notes = await Note.find({ userId: req.query.id })
    .select("title userId createdAt")
    .populate("userId", "email -_id");

  res.status(200).json(notes);
};

export const aggregateNotes = async (req, res) => {
  const match = { userId: new mongoose.Types.ObjectId(req.query.id) };
  if (req.query.title) match.title = req.query.title;

  const notes = await Note.aggregate([
    { $match: match },
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $project: {
        _id: 0,
        title: 1,
        userId: 1,
        createdAt: 1,
        "user.name": 1,
        "user.email": 1,
      },
    },
  ]);

  res.status(200).json(notes);
};

export const deleteAllNotes = async (req, res) => {
  await Note.deleteMany({ userId: req.query.id });

  res.status(200).json({ message: "Deleted" });
};
