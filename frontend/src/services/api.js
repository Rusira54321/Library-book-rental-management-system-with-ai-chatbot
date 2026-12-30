const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function getGuestId() {
  let guestId = localStorage.getItem("libraryGuestId");
  if (!guestId) {
    guestId = window.crypto?.randomUUID?.() || `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem("libraryGuestId", guestId);
  }
  return guestId;
}

export function getImageUrl(imageId) {
  return imageId ? `${API_URL}/api/book/image/${imageId}` : "";
}

export async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include"
  });
  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json") ? await response.json() : await response.blob();

  if (!response.ok) {
    throw new Error(result?.message || "Something went wrong. Please try again.");
  }
  return result;
}

export const guestHeaders = () => ({ "x-guest-id": getGuestId() });
export const getStoredGuestId = getGuestId;
