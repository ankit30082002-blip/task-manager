import { AlertTriangle, CheckCircle2, Clock3, ListTodo } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/dashboard")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading dashboard...</p>;

  const stats = [
    { label: "Total Tasks", value: data.counts.total, icon: ListTodo },
    { label: "In Progress", value: data.counts.inProgress, icon: Clock3 },
    { label: "Completed", value: data.counts.done, icon: CheckCircle2 },
    { label: "Overdue", value: data.counts.overdue, icon: AlertTriangle }
  ];

  return (
    <section className="page-stack">
      <div className="page-title">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Dashboard</h1>
        </div>
      </div>
      <div className="stats-grid">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <stat.icon size={20} />
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </div>
      <section className="panel">
        <div className="panel-heading">
          <h2>Upcoming work</h2>
        </div>
        <div className="table-list">
          {data.upcoming.length === 0 && <p className="muted">No open tasks found.</p>}
          {data.upcoming.map((task) => (
            <div className="task-row" key={task._id}>
              <div>
                <strong>{task.title}</strong>
                <span>{task.project?.name}</span>
              </div>
              <StatusBadge status={task.status} />
              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}
