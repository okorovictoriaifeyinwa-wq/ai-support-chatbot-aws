import express from "express";
import Faq from "../models/Faq.js";
import Conversation from "../models/Conversation.js";
import { getChatResponse } from "../services/huggingFaceService.js";

const router = express.Router();

// POST /api/chat - visitor sends a message, gets a bot reply
router.post("/", async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    if (!sessionId || !message) {
      return res.status(400).json({ error: "sessionId and message are required" });
    }

    const faqs = await Faq.find().sort({ createdAt: -1 }).limit(50);

    let conversation = await Conversation.findOne({ sessionId });
    if (!conversation) {
      conversation = new Conversation({ sessionId, messages: [] });
    }

    const history = conversation.messages.map((m) => ({ role: m.role, content: m.content }));

    const { answer, escalate } = await getChatResponse({ faqs, history, userMessage: message });

    conversation.messages.push({ role: "user", content: message });
    conversation.messages.push({ role: "bot", content: answer });
    if (escalate) conversation.escalated = true;
    await conversation.save();

    res.json({ answer, escalate, conversationId: conversation._id });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Something went wrong handling that message" });
  }
});

export default router;
