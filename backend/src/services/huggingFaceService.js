// Free-tier friendly chat logic:
// 1. Match the visitor's message against the FAQ knowledge base locally (no API call, always works).
// 2. If there's a confident match, optionally ask a free Hugging Face model to rephrase it more
//    conversationally. If that call fails for any reason (quota, cold start, rate limit), fall
//    back to the FAQ's exact answer - the bot still works, just slightly less polished.
// 3. If there's no confident match, or the message contains an escalation signal, flag it for a human.

const HF_API_URL = "https://api-inference.huggingface.co/models/google/flan-t5-base";
const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;
const MATCH_THRESHOLD = 0.25;

const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "do", "does", "did", "i", "you", "your", "my",
  "to", "of", "in", "on", "for", "and", "or", "how", "what", "can", "it",
  "be", "with", "this", "that", "me", "have", "has",
]);

const ESCALATE_KEYWORDS = [
  "refund", "cancel", "angry", "frustrated", "complaint", "lawyer",
  "unacceptable", "scam", "terrible", "furious", "ridiculous",
];

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

function jaccardSimilarity(a, b) {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const word of setA) if (setB.has(word)) intersection++;
  const union = new Set([...setA, ...setB]).size;
  return intersection / union;
}

function matchFaq(faqs, message) {
  let best = null;
  let bestScore = 0;
  for (const faq of faqs) {
    const score = jaccardSimilarity(message, faq.question);
    if (score > bestScore) {
      bestScore = score;
      best = faq;
    }
  }
  return { faq: best, score: bestScore };
}

function hasEscalationSignal(message) {
  const lower = message.toLowerCase();
  return ESCALATE_KEYWORDS.some((kw) => lower.includes(kw));
}

async function rephraseWithHuggingFace(question, faqAnswer) {
  if (!HF_API_KEY) return faqAnswer; // no token configured - skip straight to the reliable fallback

  const prompt = `Rephrase this customer support answer in a warm, conversational tone, in 1-2 short sentences. Keep all facts exactly the same. Question: ${question} Answer: ${faqAnswer}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(HF_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: prompt, parameters: { max_new_tokens: 100 } }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) return faqAnswer;

    const data = await res.json();
    const text = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;
    return text?.trim() || faqAnswer;
  } catch {
    // Model cold-starting, free quota used up, network blip - the FAQ answer is still correct.
    return faqAnswer;
  }
}

export async function getChatResponse({ faqs, userMessage }) {
  if (hasEscalationSignal(userMessage)) {
    return {
      answer: "Thanks for letting me know - I've flagged this for a teammate to follow up with you personally.",
      escalate: true,
    };
  }

  const { faq, score } = matchFaq(faqs, userMessage);

  if (!faq || score < MATCH_THRESHOLD) {
    return {
      answer: "I'm not confident I have the right answer for that one. A teammate will follow up shortly.",
      escalate: true,
    };
  }

  const answer = await rephraseWithHuggingFace(userMessage, faq.answer);
  return { answer, escalate: false };
}
