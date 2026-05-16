import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function canManageProject(user, project) {
  return user.role === "Admin" || project.owner.equals(user._id);
}

export const createProject = asyncHandler(async (req, res) => {
  const { name, description, members = [] } = req.body;

  if (req.user.role !== "Admin") {
    return res.status(403).json({ message: "Only admins can create projects" });
  }

  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: "Project name must be at least 2 characters" });
  }

  const uniqueMembers = [...new Set([req.user._id.toString(), ...members])];
  const foundMembers = await User.find({ _id: { $in: uniqueMembers } });

  if (foundMembers.length !== uniqueMembers.length) {
    return res.status(400).json({ message: "One or more members were not found" });
  }

  const project = await Project.create({
    name,
    description,
    owner: req.user._id,
    members: uniqueMembers
  });

  const populated = await project.populate("owner members", "name email role");
  res.status(201).json(populated);
});

export const getProjects = asyncHandler(async (req, res) => {
  const query =
    req.user.role === "Admin"
      ? {}
      : { $or: [{ owner: req.user._id }, { members: req.user._id }] };

  const projects = await Project.find(query)
    .populate("owner members", "name email role")
    .sort({ createdAt: -1 });

  res.json(projects);
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).populate("owner members", "name email role");
  if (!project) return res.status(404).json({ message: "Project not found" });

  const hasAccess =
    req.user.role === "Admin" ||
    project.owner.equals(req.user._id) ||
    project.members.some((member) => member._id.equals(req.user._id));

  if (!hasAccess) return res.status(403).json({ message: "No access to this project" });

  const tasks = await Task.find({ project: project._id })
    .populate("assignedTo createdBy", "name email role")
    .sort({ dueDate: 1 });

  res.json({ project, tasks });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (!canManageProject(req.user, project)) {
    return res.status(403).json({ message: "Only admins or project owners can update projects" });
  }

  const { name, description } = req.body;
  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  await project.save();

  res.json(await project.populate("owner members", "name email role"));
});

export const updateProjectMembers = asyncHandler(async (req, res) => {
  const { members = [] } = req.body;
  const project = await Project.findById(req.params.id);

  if (!project) return res.status(404).json({ message: "Project not found" });
  if (!canManageProject(req.user, project)) {
    return res.status(403).json({ message: "Only admins or project owners can manage members" });
  }

  const uniqueMembers = [...new Set([project.owner.toString(), ...members])];
  const foundMembers = await User.find({ _id: { $in: uniqueMembers } });
  if (foundMembers.length !== uniqueMembers.length) {
    return res.status(400).json({ message: "One or more members were not found" });
  }

  project.members = uniqueMembers;
  await project.save();
  res.json(await project.populate("owner members", "name email role"));
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (!canManageProject(req.user, project)) {
    return res.status(403).json({ message: "Only admins or project owners can delete projects" });
  }

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();
  res.json({ message: "Project deleted" });
});
