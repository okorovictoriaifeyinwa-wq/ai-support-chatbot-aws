import { useState } from "react";
import { api } from "../api/client";

export default function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login(email, password);
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--admin-bg)",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "var(--admin-surface)",
          border: "1px solid var(--admin-border)",
          borderRadius: "14px",
          padding: "32px",
          width: "320px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "20px",
            margin: 0,
            color: "var(--admin-text)",
          }}
        >
          Support console
        </h1>
        <p style={{ margin: 0, fontSize: "13px", color: "var(--admin-text-muted)" }}>
          Sign in to manage FAQs and escalated conversations.
        </p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
        />

        {error && <p style={{ color: "var(--escalate)", fontSize: "13px", margin: 0 }}>{error}</p>}

        <button type="submit" disabled={loading} style={btnStyle}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  background: "var(--admin-surface-2)",
  border: "1px solid var(--admin-border)",
  borderRadius: "8px",
  padding: "10px 12px",
  color: "var(--admin-text)",
  fontSize: "14px",
  outline: "none",
};

const btnStyle = {
  background: "var(--admin-accent)",
  border: "none",
  borderRadius: "8px",
  padding: "11px",
  color: "#06231c",
  fontWeight: 600,
  fontSize: "14px",
};
