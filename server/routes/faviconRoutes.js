import express from "express";
import {
    getAllFavicons,
    getFaviconById,
    createFavicon,
    updateFavicon,
    deleteFavicon,
} from "../controllers/faviconController.js";
import { faviconUpload } from "../middlewares/faviconUpload.js";

const router = express.Router();

// CRUD routes
router.get("/", getAllFavicons);
router.get("/:id", getFaviconById);
router.post("/", faviconUpload.single("favicon"), createFavicon);
router.put("/:id", faviconUpload.single("favicon"), updateFavicon);
router.delete("/:id", deleteFavicon);

export default router;
