import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function FaqManager({ token }) {
  const [faqs, setFaqs] = useState([]);
  const [form, setForm] = useState({ question: "", answer: "", category: "general" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const data = await api.getFaqs(token);
    setFaqs(data);
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (editingId) {
      await api.updateFaq(token, editingId, form);
    } else {
      await api.createFaq(token, form);
    }
    setForm({ question: "", answer: "", category: "general" });
    setEditingId(null);
    load();
  }

  function startEdit(faq) {
    setEditingId(faq._id);
    setForm({ question: faq.question, answer: faq.answer, category: faq.category });
  }

  async function handleDelete(id) {
    await api.deleteFaq(token, id);
    load();
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
      <div>
        <h3 style={sectionTitle}>{editingId ? "Edit FAQ" : "Add a new FAQ"}</h3>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <input
            placeholder="Question"
            value={form.question}
            onChange={(e) => setForm({ ...form, question: e.target.value })}
            required
            style={inputStyle}
          />
          <textarea
            placeholder="Answer"
            value={form.answer}
            onChange={(e) => setForm({ ...form, answer: e.target.value })}
            required
            rows={4}
            style={{ ...inputStyle, resize: "vertical" }}
          />
          <input
            placeholder="Category (e.g. billing, account)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            style={inputStyle}
          />
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit" style={btnPrimary}>
              {editingId ? "Save changes" : "Add FAQ"}
            </button>
            {editingId && (
              <button
                type="button"
                style={btnSecondary}
                onClick={() => {
                  setEditingId(null);
                  setForm({ question: "", answer: "", category: "general" });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div>
        <h3 style={sectionTitle}>Knowledge base ({faqs.length})</h3>
        {loading && <p style={{ color: "var(--admin-text-muted)" }}>Loading…</p>}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "420px", overflowY: "auto" }}>
          {faqs.map((faq) => (
            <div key={faq._id} style={faqCard}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                <strong style={{ fontSize: "13.5px", color: "var(--admin-text)" }}>{faq.question}</strong>
                <span style={{ fontSize: "11px", color: "var(--admin-text-muted)", whiteSpace: "nowrap" }}>
                  {faq.category}
                </span>
              </div>
              <p style={{ fontSize: "12.5px", color: "var(--admin-text-muted)", margin: "6px 0 10px" }}>
                {faq.answer}
              </p>
              <div style={{ display: "flex", gap: "8px" }}>
                <button style={linkBtn} onClick={() => startEdit(faq)}>
                  Edit
                </button>
                <button style={{ ...linkBtn, color: "var(--escalate)" }} onClick={() => handleDelete(faq._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const sectionTitle = {
  fontFamily: "var(--font-display)",
  fontSize: "15px",
  color: "var(--admin-text)",
  marginBottom: "10px",
};

const inputStyle = {
  background: "var(--admin-surface-2)",
  border: "1px solid var(--admin-border)",
  borderRadius: "8px",
  padding: "9px 11px",
  color: "var(--admin-text)",
  fontSize: "13.5px",
  outline: "none",
  fontFamily: "inherit",
};

const btnPrimary = {
  background: "var(--admin-accent)",
  border: "none",
  borderRadius: "8px",
  padding: "9px 16px",
  color: "#06231c",
  fontWeight: 600,
  fontSize: "13px",
};

const btnSecondary = {
  background: "transparent",
  border: "1px solid var(--admin-border)",
  borderRadius: "8px",
  padding: "9px 16px",
  color: "var(--admin-text-muted)",
  fontSize: "13px",
};

const faqCard = {
  background: "var(--admin-surface)",
  border: "1px solid var(--admin-border)",
  borderRadius: "10px",
  padding: "12px",
};

const linkBtn = {
  background: "none",
  border: "none",
  color: "var(--admin-accent)",
  fontSize: "12px",
  padding: 0,
};
