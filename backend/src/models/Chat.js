import mongoose from "mongoose";

export default mongoose.model(
  "Chat",
  new mongoose.Schema(
    {
      participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      lastMessage: String,
    },
    { timestamps: true }
  )
);
