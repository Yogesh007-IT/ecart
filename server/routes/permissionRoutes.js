import express from "express";
import { getAllUserPermissions } from "../controllers/dashboard/permissionController.js";

const router = express.Router();

// Get all permissions for a user
router.get("/users/permissions", getAllUserPermissions);

export default router;
