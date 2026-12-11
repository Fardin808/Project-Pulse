import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import { getAllStaff } from "../controllers/staffFindingController.js";

const router= express.Router();

router.get("/", authMiddleware, authorize("admin"), getAllStaff);

export default router;