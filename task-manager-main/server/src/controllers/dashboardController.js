import Task from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const filter = req.user.role === "Admin" ? {} : { assignedTo: req.user._id };
  const now = new Date();

  const [total, todo, inProgress, done, overdue, upcoming] = await Promise.all([
    Task.countDocuments(filter),
    Task.countDocuments({ ...filter, status: "Todo" }),
    Task.countDocuments({ ...filter, status: "In Progress" }),
    Task.countDocuments({ ...filter, status: "Done" }),
    Task.countDocuments({ ...filter, status: { $ne: "Done" }, dueDate: { $lt: now } }),
    Task.find({ ...filter, status: { $ne: "Done" } })
      .populate("assignedTo project", "name email title")
      .sort({ dueDate: 1 })
      .limit(6)
  ]);

  res.json({
    counts: { total, todo, inProgress, done, overdue },
    upcoming
  });
});
