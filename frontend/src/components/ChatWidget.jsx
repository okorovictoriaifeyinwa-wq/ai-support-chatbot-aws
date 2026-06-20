import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // crypto.randomUUID() only works in secure contexts (HTTPS or localhost).
  // This fallback covers plain-HTTP deployments like a bare EC2 IP address.
  return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

function getSessionId() {
  let id = localStorage.getItem("chat_session_id");
  if (!id) {
    id = generateId();
    localStorage.setItem("chat_session_id", id);
  }
  return id;
}

const styles = {
  launcher: {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    background: "var(--chat-accent)",
    border: "none",
    boxShadow: "0 6px 20px rgba(15, 157, 134, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
  },
  panel: {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    width: "340px",
    height: "460px",
    background: "var(--chat-bg)",
    borderRadius: "16px",
    border: "1px solid var(--chat-border)",
    boxShadow: "0 12px 40px rgba(15, 23, 42, 0.18)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    fontFamily: "var(--font-body)",
  },
  header: {
    background: "var(--chat-accent)",
    color: "#fff",
    padding: "16px",
    fontFamily: "var(--font-display)",
    fontWeight: 600,
    fontSize: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  body: {
    flex: 1,
    overflowY: "auto",
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    background: "var(--chat-surface)",
  },
  bubbleUser: {
    alignSelf: "flex-end",
    background: "var(--chat-bubble-user)",
    color: "#fff",
    padding: "9px 13px",
    borderRadius: "14px 14px 4px 14px",
    fontSize: "13.5px",
    maxWidth: "80%",
    lineHeight: 1.5,
  },
  bubbleBot: {
    alignSelf: "flex-start",
    background: "var(--chat-bubble-bot)",
    color: "var(--chat-text)",
    padding: "9px 13px",
    borderRadius: "14px 14px 14px 4px",
    fontSize: "13.5px",
    maxWidth: "80%",
    lineHeight: 1.5,
  },
  escalateBadge: {
    alignSelf: "flex-start",
    display: "flex",
    alignItems: "center",
    fontSize: "11.5px",
    color: "var(--escalate)",
    background: "var(--escalate-bg)",
    padding: "4px 10px",
    borderRadius: "999px",
    marginTop: "2px",
  },
  inputRow: {
    display: "flex",
    borderTop: "1px solid var(--chat-border)",
    padding: "10px",
    gap: "8px",
    background: "var(--chat-bg)",
  },
  input: {
    flex: 1,
    border: "1px solid var(--chat-border)",
    borderRadius: "10px",
    padding: "9px 11px",
    fontSize: "13.5px",
    fontFamily: "var(--font-body)",
    outline: "none",
  },
  sendBtn: {
    border: "none",
    background: "var(--chat-accent)",
    color: "#fff",
    borderRadius: "10px",
    padding: "0 14px",
    fontWeight: 600,
    fontSize: "13px",
  },
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", content: "Hi! Ask me anything and I'll do my best to help.", escalate: false },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bodyRef = useRef(null);
  const sessionId = useRef(getSessionId());

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      const { answer, escalate } = await api.sendMessage(sessionId.current, text);
      setMessages((prev) => [...prev, { role: "bot", content: answer, escalate }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: "Something went wrong on our end. Please try again in a moment.", escalate: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button style={styles.launcher} onClick={() => setOpen(true)} aria-label="Open support chat">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      </button>
    );
  }

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <span>Support</span>
        <button
          onClick={() => setOpen(false)}
          aria-label="Close chat"
          style={{ background: "none", border: "none", color: "#fff", fontSize: "18px" }}
        >
          &times;
        </button>
      </div>

      <div style={styles.body} ref={bodyRef}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={m.role === "user" ? styles.bubbleUser : styles.bubbleBot}>{m.content}</div>
            {m.role === "bot" && m.escalate && (
              <div style={styles.escalateBadge}>
                <span className="escalate-dot" />
                Flagged for a teammate to follow up
              </div>
            )}
          </div>
        ))}
        {loading && <div style={styles.bubbleBot}>Typing…</div>}
      </div>

      <div style={styles.inputRow}>
        <input
          style={styles.input}
          value={input}
          placeholder="Type your question…"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button style={styles.sendBtn} onClick={handleSend} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
}
