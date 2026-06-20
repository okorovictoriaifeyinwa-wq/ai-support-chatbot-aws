import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "bot"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

const conversationSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    messages: { type: [messageSchema], default: [] },
    escalated: { type: Boolean, default: false },
    resolved: { type: Boolean, default: false },
    visitorName: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Conversation", conversationSchema);
