import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";

async function findTaskForUser(taskId, user) {
  const task = await Task.findById(taskId).populate("project");
  if (!task) return null;

  const project = task.project;
  const hasAccess =
    user.role === "Admin" ||
    project.owner.equals(user._id) ||
    project.members.some((member) => member.equals(user._id));

  return hasAccess ? task : false;
}

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, project, assignedTo, status, priority, dueDate } = req.body;

  if (!title || !project || !assignedTo || !dueDate) {
    return res.status(400).json({ message: "Title, project, assigned user and due date are required" });
  }

  const foundProject = await Project.findById(project);
  if (!foundProject) return res.status(404).json({ message: "Project not found" });

  const canCreate = req.user.role === "Admin" || foundProject.owner.equals(req.user._id);
  if (!canCreate) return res.status(403).json({ message: "Only admins or project owners can create tasks" });

  const isAssignedMember =
    foundProject.owner.equals(assignedTo) ||
    foundProject.members.some((member) => member.equals(assignedTo));
  if (!isAssignedMember) {
    return res.status(400).json({ message: "Assigned user must be part of the project" });
  }

  const task = await Task.create({
    title,
    description,
    project,
    assignedTo,
    createdBy: req.user._id,
    status,
    priority,
    dueDate
  });

  res.status(201).json(await task.populate("assignedTo createdBy project", "name email role title"));
});

export const getTasks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.project) filter.project = req.query.project;
  if (req.query.status) filter.status = req.query.status;

  if (req.user.role !== "Admin") {
    filter.assignedTo = req.user._id;
  }

  const tasks = await Task.find(filter)
    .populate("assignedTo createdBy project", "name email role title")
    .sort({ dueDate: 1 });

  res.json(tasks);
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await findTaskForUser(req.params.id, req.user);
  if (task === null) return res.status(404).json({ message: "Task not found" });
  if (task === false) return res.status(403).json({ message: "No access to this task" });

  const project = task.project;
  const canManage = req.user.role === "Admin" || project.owner.equals(req.user._id);
  const isAssignee = task.assignedTo.equals(req.user._id);

  if (!canManage && !isAssignee) {
    return res.status(403).json({ message: "You cannot update this task" });
  }

  const { title, description, assignedTo, status, priority, dueDate } = req.body;

  if (canManage) {
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (assignedTo !== undefined) {
      const isMember =
        project.owner.equals(assignedTo) || project.members.some((member) => member.equals(assignedTo));
      if (!isMember) return res.status(400).json({ message: "Assigned user must be part of the project" });
      task.assignedTo = assignedTo;
    }
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
  }

  if (status !== undefined) task.status = status;

  await task.save();
  res.json(await task.populate("assignedTo createdBy project", "name email role title"));
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await findTaskForUser(req.params.id, req.user);
  if (task === null) return res.status(404).json({ message: "Task not found" });
  if (task === false) return res.status(403).json({ message: "No access to this task" });

  const canManage = req.user.role === "Admin" || task.project.owner.equals(req.user._id);
  if (!canManage) return res.status(403).json({ message: "Only admins or project owners can delete tasks" });

  await task.deleteOne();
  res.json({ message: "Task deleted" });
});
