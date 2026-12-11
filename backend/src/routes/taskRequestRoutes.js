import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

import {
  createTaskRequest,
  getMyTaskRequests,
  getAllTaskRequests,
  updateTaskRequest,
} from "../controllers/taskRequestController.js";

const router = express.Router();


// Staff creates a task change request
router.post(
  "/",
  authMiddleware,
  authorize("staff"),
  createTaskRequest
);


// Staff views their own requests
router.get(
  "/my-requests",
  authMiddleware,
  authorize("staff"),
  getMyTaskRequests
);


// Admin views all requests
router.get(
  "/",
  authMiddleware,
  authorize("admin"),
  getAllTaskRequests
);


// Admin approves/rejects a request
router.put(
  "/:id",
  authMiddleware,
  authorize("admin"),
  updateTaskRequest
);


export default router;