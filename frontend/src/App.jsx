import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ChatWidget from "./components/ChatWidget";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

function LandingPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--chat-bg)",
        color: "var(--chat-text)",
        fontFamily: "var(--font-body)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px",
      }}
    >
      <div style={{ maxWidth: "480px", textAlign: "center" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "28px", marginBottom: "12px" }}>
          Customer support, answered.
        </h1>
        <p style={{ color: "var(--chat-text-muted)", fontSize: "15px", lineHeight: 1.6 }}>
          This is a demo storefront with the support chat widget embedded bottom-right. Ask a
          question — the bot answers from a FAQ knowledge base, and hands off to a human for
          anything it can't confidently answer.
        </p>
      </div>
      <ChatWidget />
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem("admin_session");
    return saved ? JSON.parse(saved) : null;
  });

  function handleLogin(data) {
    localStorage.setItem("admin_session", JSON.stringify(data));
    setSession(data);
  }

  function handleLogout() {
    localStorage.removeItem("admin_session");
    setSession(null);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/admin"
          element={
            session ? <Navigate to="/admin/dashboard" /> : <AdminLogin onLogin={handleLogin} />
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            session ? (
              <AdminDashboard session={session} onLogout={handleLogout} />
            ) : (
              <Navigate to="/admin" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
