import { useState } from "react";
import FaqManager from "../components/FaqManager";
import ConversationList from "../components/ConversationList";

export default function AdminDashboard({ session, onLogout }) {
  const [tab, setTab] = useState("conversations");

  return (
    <div style={{ minHeight: "100vh", background: "var(--admin-bg)", color: "var(--admin-text)" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 28px",
          borderBottom: "1px solid var(--admin-border)",
        }}
      >
        <div style={{ fontFamily: "var(--font-display)", fontSize: "17px" }}>Support console</div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{ fontSize: "13px", color: "var(--admin-text-muted)" }}>{session.email}</span>
          <button onClick={onLogout} style={logoutBtn}>
            Sign out
          </button>
        </div>
      </header>

      <nav style={{ display: "flex", gap: "4px", padding: "16px 28px 0" }}>
        {["conversations", "faqs"].map((t) => (
          <button key={t} onClick={() => setTab(t)} style={tab === t ? tabActive : tabInactive}>
            {t === "conversations" ? "Conversations" : "FAQs"}
          </button>
        ))}
      </nav>

      <main style={{ padding: "20px 28px 40px" }}>
        {tab === "conversations" ? (
          <ConversationList token={session.token} />
        ) : (
          <FaqManager token={session.token} />
        )}
      </main>
    </div>
  );
}

const logoutBtn = {
  background: "transparent",
  border: "1px solid var(--admin-border)",
  color: "var(--admin-text-muted)",
  borderRadius: "8px",
  padding: "6px 12px",
  fontSize: "12.5px",
};

const tabBase = {
  background: "transparent",
  border: "none",
  borderBottom: "2px solid transparent",
  padding: "8px 14px",
  fontSize: "13.5px",
  color: "var(--admin-text-muted)",
};

const tabActive = { ...tabBase, color: "var(--admin-accent)", borderBottom: "2px solid var(--admin-accent)" };
const tabInactive = tabBase;
