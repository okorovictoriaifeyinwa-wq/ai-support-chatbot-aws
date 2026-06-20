import express from "express";
import Faq from "../models/Faq.js";
import Conversation from "../models/Conversation.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// --- FAQs ---

router.get("/faqs", requireAuth, async (req, res) => {
  const faqs = await Faq.find().sort({ createdAt: -1 });
  res.json(faqs);
});

router.post("/faqs", requireAuth, async (req, res) => {
  const { question, answer, category } = req.body;
  if (!question || !answer) {
    return res.status(400).json({ error: "question and answer are required" });
  }
  const faq = await Faq.create({ question, answer, category });
  res.status(201).json(faq);
});

router.put("/faqs/:id", requireAuth, async (req, res) => {
  const { question, answer, category } = req.body;
  const faq = await Faq.findByIdAndUpdate(
    req.params.id,
    { question, answer, category },
    { new: true }
  );
  if (!faq) return res.status(404).json({ error: "FAQ not found" });
  res.json(faq);
});

router.delete("/faqs/:id", requireAuth, async (req, res) => {
  const faq = await Faq.findByIdAndDelete(req.params.id);
  if (!faq) return res.status(404).json({ error: "FAQ not found" });
  res.json({ success: true });
});

// --- Conversations ---

router.get("/conversations", requireAuth, async (req, res) => {
  const { escalatedOnly } = req.query;
  const filter = escalatedOnly === "true" ? { escalated: true } : {};
  const conversations = await Conversation.find(filter).sort({ updatedAt: -1 }).limit(100);
  res.json(conversations);
});

router.patch("/conversations/:id/resolve", requireAuth, async (req, res) => {
  const conversation = await Conversation.findByIdAndUpdate(
    req.params.id,
    { resolved: true },
    { new: true }
  );
  if (!conversation) return res.status(404).json({ error: "Conversation not found" });
  res.json(conversation);
});

export default router;
