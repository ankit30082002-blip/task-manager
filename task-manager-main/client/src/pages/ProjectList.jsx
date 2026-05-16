import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProjectList() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/projects")
      .then(setProjects)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section className="page-stack">
      <div className="page-title">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1>Projects</h1>
        </div>
        {user.role === "Admin" && (
          <Link className="primary-button compact" to="/projects/new">
            <Plus size={16} />
            Project
          </Link>
        )}
      </div>
      {error && <p className="error">{error}</p>}
      <div className="project-grid">
        {projects.map((project) => (
          <Link className="project-card" to={`/projects/${project._id}`} key={project._id}>
            <div>
              <h2>{project.name}</h2>
              <p>{project.description || "No description added"}</p>
            </div>
            <span>{project.members.length} members</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
