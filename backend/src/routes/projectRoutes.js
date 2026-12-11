import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

import {createProject,getAllProjects,deleteProject,updateProject,getMyProjects} from "../controllers/projectController.js";

const router = express.Router();

// Staff projects
router.get("/my-projects", authMiddleware, authorize("staff"), getMyProjects);

// Admin projects
router.get("/", authMiddleware, authorize("admin"), getAllProjects);

router.post("/", authMiddleware, authorize("admin"), createProject);

router.delete("/:id", authMiddleware, authorize("admin"), deleteProject);

router.put("/:id", authMiddleware, authorize("admin"), updateProject);

export default router;