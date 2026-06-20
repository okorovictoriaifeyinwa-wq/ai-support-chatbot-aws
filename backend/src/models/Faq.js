import mongoose from "mongoose";

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    category: { type: String, default: "general", trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("Faq", faqSchema);
