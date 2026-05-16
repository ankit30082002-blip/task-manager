import { Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const emptyTask = {
  title: "",
  description: "",
  assignedTo: "",
  priority: "Medium",
  status: "Todo",
  dueDate: ""
};

export default function ProjectView() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyTask);
  const [error, setError] = useState("");

  const canManage = useMemo(() => {
    if (!project) return false;
    return user.role === "Admin" || project.owner?._id === user._id;
  }, [project, user]);

  async function loadProject() {
    const data = await api(`/projects/${id}`);
    setProject(data.project);
    setTasks(data.tasks);
    setForm((current) => ({ ...current, assignedTo: data.project.members?.[0]?._id || "" }));
  }

  useEffect(() => {
    loadProject().catch((err) => setError(err.message));
  }, [id]);

  async function createTask(event) {
    event.preventDefault();
    setError("");
    try {
      await api("/tasks", {
        method: "POST",
        body: JSON.stringify({ ...form, project: id })
      });
      setForm({ ...emptyTask, assignedTo: project.members?.[0]?._id || "" });
      await loadProject();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateStatus(taskId, status) {
    setError("");
    try {
      await api(`/tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      await loadProject();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(taskId) {
    setError("");
    try {
      await api(`/tasks/${taskId}`, { method: "DELETE" });
      await loadProject();
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !project) return <p className="error">{error}</p>;
  if (!project) return <p>Loading project...</p>;

  return (
    <section className="page-stack">
      <div className="page-title">
        <div>
          <p className="eyebrow">Project</p>
          <h1>{project.name}</h1>
          <p className="muted">{project.description || "No description added"}</p>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      <section className="panel">
        <div className="panel-heading">
          <h2>Team</h2>
        </div>
        <div className="team-strip">
          {project.members.map((member) => (
            <span key={member._id}>
              {member.name} <small>{member.role}</small>
            </span>
          ))}
        </div>
      </section>
      {canManage && (
        <form className="panel task-form" onSubmit={createTask}>
          <div className="panel-heading">
            <h2>Create task</h2>
          </div>
          <input
            placeholder="Task title"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            required
            minLength={2}
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            rows={3}
          />
          <div className="form-grid">
            <select value={form.assignedTo} onChange={(event) => setForm({ ...form, assignedTo: event.target.value })}>
              {project.members.map((member) => (
                <option value={member._id} key={member._id}>
                  {member.name}
                </option>
              ))}
            </select>
            <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
              required
            />
          </div>
          <button className="primary-button">
            <Save size={16} />
            Add task
          </button>
        </form>
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>Tasks</h2>
        </div>
        <div className="table-list">
          {tasks.length === 0 && <p className="muted">No tasks added yet.</p>}
          {tasks.map((task) => (
            <TaskRow
              canManage={canManage}
              key={task._id}
              onDelete={deleteTask}
              onStatusChange={updateStatus}
              task={task}
              user={user}
            />
          ))}
        </div>
      </section>
    </section>
  );
}

function TaskRow({ task, user, canManage, onStatusChange, onDelete }) {
  const canUpdateStatus = canManage || task.assignedTo?._id === user._id;

  return (
    <div className="task-row">
      <div>
        <strong>{task.title}</strong>
        <span>
          {task.assignedTo?.name} · {task.priority}
        </span>
      </div>
      <StatusBadge status={task.status} />
      <span>{new Date(task.dueDate).toLocaleDateString()}</span>
      <select
        disabled={!canUpdateStatus}
        value={task.status}
        onChange={(event) => onStatusChange(task._id, event.target.value)}
      >
        <option>Todo</option>
        <option>In Progress</option>
        <option>Done</option>
      </select>
      {canManage && (
        <button className="icon-button danger" onClick={() => onDelete(task._id)} title="Delete task">
          <Trash2 size={17} />
        </button>
      )}
    </div>
  );
}
