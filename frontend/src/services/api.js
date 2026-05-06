/**
 * API client for Flask backend. During `npm run dev`, requests are proxied via Vite (see vite.config.js).
 * For production, set `VITE_API_URL` to your backend origin (without trailing slash).
 */

const baseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

async function handleJsonResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.error || data.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export async function predictUrl(url) {
  const res = await fetch(`${baseUrl}/api/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  return handleJsonResponse(res);
}

export async function fetchModelInfo() {
  const res = await fetch(`${baseUrl}/api/model-info`);
  return handleJsonResponse(res);
}

export async function fetchHealth() {
  const res = await fetch(`${baseUrl}/api/health`);
  return handleJsonResponse(res);
}
