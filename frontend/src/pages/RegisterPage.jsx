import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); setError(""); setLoading(true);
    try { await register(form.name, form.email, form.password); navigate("/login", { state: { registered: true } }); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return <main className="auth-container"><form className="form-panel" onSubmit={handleSubmit}><p className="eyebrow">Join the library</p><h1>Create account</h1>
    <label>Full name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
    <label>Email<input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
    <label>Password<input type="password" minLength="8" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /><small>Use at least 8 characters, including uppercase, lowercase, a number and a special character.</small></label>
    {error && <p className="error-message">{error}</p>}<button className="button button-full" disabled={loading}>{loading ? "Creating account..." : "Register"}</button>
    <p className="form-footnote">Already registered? <Link to="/login">Login</Link></p>
  </form></main>;
}
