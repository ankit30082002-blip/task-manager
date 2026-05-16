import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProjectForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", members: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    api("/auth/users").then(setUsers).catch((err) => setError(err.message));
  }, []);

  if (user.role !== "Admin") {
    return <p className="error">Admin access required.</p>;
  }

  function toggleMember(id) {
    setForm((current) => ({
      ...current,
      members: current.members.includes(id)
        ? current.members.filter((member) => member !== id)
        : [...current.members, id]
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      const project = await api("/projects", {
        method: "POST",
        body: JSON.stringify(form)
      });
      navigate(`/projects/${project._id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page-stack narrow">
      <div className="page-title">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>New Project</h1>
        </div>
      </div>
      <form className="panel form" onSubmit={handleSubmit}>
        <label>
          Project name
          <input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
            minLength={2}
          />
        </label>
        <label>
          Description
          <textarea
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            rows={4}
          />
        </label>
        <div>
          <span className="label-text">Team members</span>
          <div className="member-list">
            {users.map((user) => (
              <label className="check-row" key={user._id}>
                <input
                  type="checkbox"
                  checked={form.members.includes(user._id)}
                  onChange={() => toggleMember(user._id)}
                />
                <span>{user.name}</span>
                <small>{user.role}</small>
              </label>
            ))}
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="primary-button">Create project</button>
      </form>
    </section>
  );
}
