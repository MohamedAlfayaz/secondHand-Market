import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    chatId: {
      type: String,
      required: true,
    },
    senderId: {
      type: String,
      required: true,
    },
    text: {
      type: String,
    },
    image: {
      type: String, // image URL
    },

    // message status
    status: {
      type: String,
      enum: ["sent", "delivered", "seen"],
      default: "sent",
    },

    // group read receipts
    readBy: {
      type: [String], // userIds
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
