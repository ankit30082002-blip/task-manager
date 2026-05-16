import Project from "../models/Project.js";

export async function loadProject(req, res, next) {
  const projectId = req.params.projectId || req.params.id || req.body.project;
  const project = await Project.findById(projectId);

  if (!project) return res.status(404).json({ message: "Project not found" });

  const isAdmin = req.user.role === "Admin";
  const isMember = project.members.some((member) => member.equals(req.user._id));
  const isOwner = project.owner.equals(req.user._id);

  if (!isAdmin && !isMember && !isOwner) {
    return res.status(403).json({ message: "No access to this project" });
  }

  req.project = project;
  next();
}
