import express from "express";
import {
    getAllReviews,
    getApprovedReviews,
    getPendingReviews,
    createReview,
    updateReview,
    deleteReview,
    markAsSpam
} from "../controllers/reviewsController.js";

import { uploadReviewImages } from "../middlewares/uploadReviewImages.js";

const router = express.Router();

router.get("/", getAllReviews);
router.get("/approved", getApprovedReviews);
router.get("/pending", getPendingReviews);
router.post("/", uploadReviewImages, createReview);
router.put("/:id", updateReview);
router.delete("/:id", deleteReview);
router.put("/:id/spam", markAsSpam);


export default router;
