import { createContext, useContext, useState } from "react";
import { apiRequest, getStoredGuestId } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("libraryUser")) || null; }
    catch { return null; }
  });

  async function login(email, password) {
    const result = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    const loggedInUser = result.data;
    setUser(loggedInUser);
    localStorage.setItem("libraryUser", JSON.stringify(loggedInUser));

    try {
      await apiRequest("/api/cart/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestId: getStoredGuestId() })
      });
    } catch (error) {
      console.warn("Could not merge guest cart:", error.message);
    }
    return loggedInUser;
  }

  async function register(name, email, password) {
    return apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });
  }

  async function logout() {
    // Ask the backend to expire the HTTP-only authentication cookie.
    await apiRequest("/api/auth/logout", { method: "POST" });
    setUser(null);
    localStorage.removeItem("libraryUser");
  }

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
