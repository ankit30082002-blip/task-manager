import express from "express";
import {
  createProject,
  deleteProject,
  getProject,
  getProjects,
  updateProject,
  updateProjectMembers
} from "../controllers/projectController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.route("/").get(getProjects).post(createProject);
router.route("/:id").get(getProject).patch(updateProject).delete(deleteProject);
router.patch("/:id/members", updateProjectMembers);

export default router;
