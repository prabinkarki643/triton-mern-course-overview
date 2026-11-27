// src/config/database.ts
// One job: open the Mongoose connection, or stop the process. There is no
// point letting the server listen on a port when it cannot reach the
// database -- every request would fail with a confusing 500.
import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI: string = process.env.MONGODB_URI || "";

    if (!mongoURI) {
      throw new Error("MONGODB_URI is not defined in environment variables");
    }

    await mongoose.connect(mongoURI);
    console.log("MongoDB connected successfully");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("MongoDB connection failed:", message);
    process.exit(1);
  }
};

export default connectDB;
