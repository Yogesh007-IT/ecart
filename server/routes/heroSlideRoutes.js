import express from "express";
import { upload } from "../middlewares/heroSlideUpload.js";
import {
    getSlides,
    getSlide,
    createSlide,
    updateSlide,
    deleteSlide,
} from "../controllers/heroSlideController.js";

const router = express.Router();

router.get("/", getSlides);
router.get("/:id", getSlide);
router.post("/", upload.single("media"), createSlide);
router.put("/:id", upload.single("media"), updateSlide);
router.delete("/:id", deleteSlide);

export default router;
