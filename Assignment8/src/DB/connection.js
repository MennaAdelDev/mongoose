import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sticky-notes"
    );
    console.log("DB connected");
  } catch (error) {
    console.log("DB connection failed", error.message);
    process.exit(1);
  }
};

export default connectDB;
