import { db } from "../db/sql.js";
import { eq, inArray } from "drizzle-orm";
import { reviews, reviewImages } from "../db/schema.js";
import path from "path";
import fs from "fs";

// ✅ Helper: Build full image URL with host
const getFullUrl = (req, relativePath) => {
    const host = `${req.protocol}://${req.get("host")}`;
    return `${host}${relativePath}`;
};

// =======================================
// 📍 Get All Reviews
// =======================================
export const getAllReviews = async (req, res) => {
    try {
        const { rating, userId, productId } = req.query;
        let query = db.select().from(reviews);

        if (rating) query = query.where(eq(reviews.rating, Number(rating)));
        if (userId) query = query.where(eq(reviews.userId, Number(userId)));
        if (productId) query = query.where(eq(reviews.productId, Number(productId)));

        const allReviews = await query.orderBy(reviews.createdAt);

        const reviewIds = allReviews.map(r => r.id);
        const allImages = reviewIds.length
            ? await db.select().from(reviewImages).where(inArray(reviewImages.reviewId, reviewIds))
            : [];

        const reviewsWithImages = allReviews.map(r => ({
            ...r,
            images: allImages
                .filter(img => img.reviewId === r.id)
                .map(img => getFullUrl(req, img.imageUrl)),
        }));

        res.json(reviewsWithImages);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching reviews", error: error.message });
    }
};

// =======================================
// 📍 Get Pending Reviews
// =======================================
export const getPendingReviews = async (req, res) => {
    try {
        const pending = await db.select().from(reviews).where(eq(reviews.isApproved, false));
        res.json(pending);
    } catch (error) {
        res.status(500).json({ message: "Error fetching pending reviews", error: error.message });
    }
};

// =======================================
// 📍 Get Approved Reviews
// =======================================
export const getApprovedReviews = async (req, res) => {
    try {
        const { productId } = req.query;

        // 1️⃣ Fetch approved reviews for the given product (if provided)
        let query = db.select().from(reviews).where(eq(reviews.isApproved, true));
        if (productId) query = query.where(eq(reviews.productId, Number(productId)));

        const approvedReviews = await query;

        // 2️⃣ Get all review IDs
        const reviewIds = approvedReviews.map(r => r.id);

        // 3️⃣ Fetch related images
        const allImages = reviewIds.length
            ? await db.select().from(reviewImages).where(inArray(reviewImages.reviewId, reviewIds))
            : [];

        // 4️⃣ Combine reviews with their images (full URLs)
        const reviewsWithImages = approvedReviews.map(r => ({
            ...r,
            images: allImages
                .filter(img => img.reviewId === r.id)
                .map(img => getFullUrl(req, img.imageUrl)),
        }));

        res.json(reviewsWithImages);
    } catch (error) {
        console.error("Error fetching approved reviews:", error);
        res.status(500).json({ message: "Error fetching approved reviews", error: error.message });
    }
};

// =======================================
// 📍 Create Review (with host-based image URLs)
// =======================================
export const createReview = async (req, res) => {
    try {
        const { productId, userId, orderId, rating, title = "", comment = "" } = req.body;

        if (!productId || !userId || !rating) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        // Insert the review
        const [newReview] = await db
            .insert(reviews)
            .values({
                productId,
                userId,
                orderId,
                rating,
                title,
                comment,
                isVerifiedPurchase: !!orderId,
            })
            .returning();

        let fullImageUrls = [];

        // Insert images and build full URLs
        if (req.files && req.files.length > 0) {
            const imageRecords = req.files.map(file => ({
                reviewId: newReview.id,
                imageUrl: `/uploads/reviewImages/${file.filename}`,
            }));
            await db.insert(reviewImages).values(imageRecords);

            // Build full URLs
            const host = `${req.protocol}://${req.get("host")}`;
            fullImageUrls = imageRecords.map(img => `${host}${img.imageUrl}`);
        }

        // Return review with full image URLs
        res.status(201).json({
            message: "Review created successfully",
            review: { ...newReview, images: fullImageUrls }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error creating review", error: error.message });
    }
};

// =======================================
// 📍 Update Review
// =======================================
export const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const [updated] = await db
            .update(reviews)
            .set({ ...updates, updatedAt: new Date() })
            .where(eq(reviews.id, Number(id)))
            .returning();

        res.json({ message: "Review updated successfully", review: updated });
    } catch (error) {
        res.status(500).json({ message: "Error updating review", error: error.message });
    }
};

// =======================================
// 📍 Delete Review and its images
// =======================================
export const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        const images = await db.select().from(reviewImages).where(eq(reviewImages.reviewId, Number(id)));

        for (const img of images) {
            const imgPath = path.join(process.cwd(), img.imageUrl);
            if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
        }

        await db.delete(reviewImages).where(eq(reviewImages.reviewId, Number(id)));
        await db.delete(reviews).where(eq(reviews.id, Number(id)));

        res.json({ message: "Review and images deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting review", error: error.message });
    }
};

// =======================================
// 📍 Mark as Spam
// =======================================
export const markAsSpam = async (req, res) => {
    try {
        const { id } = req.params;

        const [updated] = await db
            .update(reviews)
            .set({ isApproved: false })
            .where(eq(reviews.id, Number(id)))
            .returning();

        res.json({ message: "Review marked as spam/rejected", review: updated });
    } catch (error) {
        res.status(500).json({ message: "Error marking review", error: error.message });
    }
};

// 📍 Check if a review exists for a product & order
export const hasReviewForProduct = async (req, res) => {
    try {
        const { productId, userId, orderId } = req.query;

        const existing = await db
            .select()
            .from(reviews)
            .where(
                eq(reviews.productId, Number(productId)),
                eq(reviews.userId, Number(userId)),
                eq(reviews.orderId, Number(orderId))
            );

        res.json({ hasReview: existing.length > 0 });
    } catch (error) {
        res.status(500).json({ message: "Error checking review", error: error.message });
    }
};

