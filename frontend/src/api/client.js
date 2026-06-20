const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

export const api = {
  sendMessage: (sessionId, message) =>
    request("/chat", { method: "POST", body: { sessionId, message } }),
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: { email, password } }),
  getFaqs: (token) => request("/admin/faqs", { token }),
  createFaq: (token, faq) => request("/admin/faqs", { method: "POST", body: faq, token }),
  updateFaq: (token, id, faq) => request(`/admin/faqs/${id}`, { method: "PUT", body: faq, token }),
  deleteFaq: (token, id) => request(`/admin/faqs/${id}`, { method: "DELETE", token }),
  getConversations: (token, escalatedOnly) =>
    request(`/admin/conversations${escalatedOnly ? "?escalatedOnly=true" : ""}`, { token }),
  resolveConversation: (token, id) =>
    request(`/admin/conversations/${id}/resolve`, { method: "PATCH", token }),
};
