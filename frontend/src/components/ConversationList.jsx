import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function ConversationList({ token }) {
  const [conversations, setConversations] = useState([]);
  const [escalatedOnly, setEscalatedOnly] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, [escalatedOnly]);

  async function load() {
    setLoading(true);
    const data = await api.getConversations(token, escalatedOnly);
    setConversations(data);
    setLoading(false);
  }

  async function handleResolve(id) {
    await api.resolveConversation(token, id);
    load();
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "15px", color: "var(--admin-text)", margin: 0 }}>
          Conversations
        </h3>
        <label style={{ fontSize: "12.5px", color: "var(--admin-text-muted)", display: "flex", gap: "6px" }}>
          <input
            type="checkbox"
            checked={escalatedOnly}
            onChange={(e) => setEscalatedOnly(e.target.checked)}
          />
          Escalated only
        </label>
      </div>

      {loading && <p style={{ color: "var(--admin-text-muted)" }}>Loading…</p>}

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {conversations.map((c) => (
          <div key={c._id} style={card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", fontSize: "12.5px" }}>
                {c.escalated && !c.resolved && <span className="escalate-dot" />}
                <span style={{ color: "var(--admin-text-muted)" }}>
                  Session {c.sessionId.slice(0, 8)} · {new Date(c.updatedAt).toLocaleString()}
                </span>
              </div>
              {c.escalated && !c.resolved && (
                <button style={resolveBtn} onClick={() => handleResolve(c._id)}>
                  Mark resolved
                </button>
              )}
              {c.resolved && <span style={{ fontSize: "11.5px", color: "var(--admin-accent)" }}>Resolved</span>}
            </div>

            <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
              {c.messages.slice(-4).map((m, i) => (
                <div key={i} style={{ fontSize: "12.5px", color: "var(--admin-text)" }}>
                  <strong style={{ color: m.role === "user" ? "var(--admin-text-muted)" : "var(--admin-accent)" }}>
                    {m.role === "user" ? "Visitor: " : "Bot: "}
                  </strong>
                  {m.content}
                </div>
              ))}
            </div>
          </div>
        ))}
        {!loading && conversations.length === 0 && (
          <p style={{ color: "var(--admin-text-muted)", fontSize: "13px" }}>Nothing here yet.</p>
        )}
      </div>
    </div>
  );
}

const card = {
  background: "var(--admin-surface)",
  border: "1px solid var(--admin-border)",
  borderRadius: "10px",
  padding: "14px",
};

const resolveBtn = {
  background: "transparent",
  border: "1px solid var(--admin-accent)",
  color: "var(--admin-accent)",
  borderRadius: "6px",
  padding: "4px 10px",
  fontSize: "11.5px",
};
