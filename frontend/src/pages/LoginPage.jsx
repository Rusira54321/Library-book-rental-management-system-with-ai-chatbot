import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); setError(""); setLoading(true);
    try { await login(form.email, form.password); navigate(location.state?.from || "/"); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return <main className="auth-container"><form className="form-panel" onSubmit={handleSubmit}><p className="eyebrow">Welcome back</p><h1>Login</h1>{location.state?.registered && <p className="success-message">Your account was created. Please log in.</p>}
    <label>Email<input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
    <label>Password<input type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
    {error && <p className="error-message">{error}</p>}<button className="button button-full" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
    <p className="form-footnote">Don't have an account? <Link to="/register">Register</Link></p>
  </form></main>;
}
