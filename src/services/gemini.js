const base = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function request(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = "Bearer " + token;
  const response = await fetch(base + "/api" + path, {
    method, headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Backend unavailable. Check your server configuration.");
  return data;
}

export function analyzeSymptoms(symptoms, consent, saveActivity, token) {
  return request("/analyze", { method: "POST", body: { symptoms, consent, saveActivity }, token });
}

export function authenticate(mode, username, password) {
  return request("/auth/" + mode, { method: "POST", body: { username, password } });
}

export function logout(token) { return request("/auth/logout", { method:"POST", token }); }
export function getHistory(token) { return request("/history", { token }); }
export function clearHistory(token) { return request("/history", { method:"DELETE", token }); }
