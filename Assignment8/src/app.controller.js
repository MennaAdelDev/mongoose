import express from "express";
import connectDB from "./DB/connection.js";
import userRouter from "./modules/users/user.controller.js";
import noteRouter from "./modules/notes/note.controller.js";

const bootstrap = async () => {
  const app = express();
  const port = process.env.PORT || 3000;

  await connectDB();

  app.use(express.json());
  app.use("/users", userRouter);
  app.use("/notes", noteRouter);

  app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
  });

  app.use((err, req, res, next) => {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Email already exists." });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid id" });
    }
    res.status(500).json({ message: "Internal server error", error: err.message });
  });

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

export default bootstrap;
