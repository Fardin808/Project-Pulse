import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

import {
  createTask,
  getProjectTasks,
  updateTask,
  getTaskById,
  deleteTask,
  getMyTasks,
  getMyProjectTasks, updateStaffTask,getStaffTaskById,

} from "../controllers/taskController.js";

const router = express.Router();


// Create task
router.post("/", authMiddleware, authorize("admin"), createTask);


// Get tasks assigned to logged-in staff
router.get("/my-tasks", authMiddleware, authorize("staff"), getMyTasks);


// Get single task
router.get("/single/:id", authMiddleware, authorize("admin"), getTaskById);


router.get("/my-project/:projectId", authMiddleware, authorize("staff"),getMyProjectTasks);

// Get single task for assigned staff
router.get("/staff/single/:id", authMiddleware, authorize("staff"),getStaffTaskById);

// Get all tasks of a project
router.get("/:projectId", authMiddleware, authorize("admin"), getProjectTasks);


// Update task
router.put("/:id", authMiddleware, authorize("admin"), updateTask);


// Delete task
router.delete("/:id", authMiddleware, authorize("admin"), deleteTask);

// update task by staff
router.put("/staff/:id", authMiddleware, authorize("staff"),updateStaffTask);

export default router;