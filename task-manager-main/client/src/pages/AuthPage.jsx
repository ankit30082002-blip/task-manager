import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Member" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (isSignup) await signup(form);
      else await login({ email: form.email, password: form.password });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">Team Task Manager</p>
          <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
        </div>
        <form onSubmit={handleSubmit} className="form">
          {isSignup && (
            <label>
              Name
              <input name="name" value={form.name} onChange={updateField} required minLength={2} />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={updateField} required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              required
              minLength={6}
            />
          </label>
          {isSignup && (
            <label>
              Role
              <select name="role" value={form.role} onChange={updateField}>
                <option>Member</option>
                <option>Admin</option>
              </select>
            </label>
          )}
          {error && <p className="error">{error}</p>}
          <button className="primary-button" disabled={saving}>
            {saving ? "Please wait" : isSignup ? "Sign up" : "Login"}
            <ArrowRight size={17} />
          </button>
        </form>
        <p className="muted">
          {isSignup ? "Already have an account?" : "New here?"}{" "}
          <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Login" : "Create account"}</Link>
        </p>
      </section>
    </main>
  );
}
