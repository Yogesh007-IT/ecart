import express from "express";
import {
    createCoupon,
    getAllCoupons,
    getCouponById,
    updateCoupon,
    deleteCoupon,
    getCouponsByStatus,
    recordCouponUsage,
    getCouponUsageReport,
} from "../controllers/couponsController.js";

const router = express.Router();

// ✅ Order matters! Define static routes first
router.get("/usage", getCouponUsageReport);
router.get("/", getAllCoupons);
router.get("/:id", getCouponById);
router.post("/", createCoupon);
router.put("/:id", updateCoupon);
router.delete("/:id", deleteCoupon);
router.get("/status/filter", getCouponsByStatus);
router.post("/record-usage", recordCouponUsage);

export default router;
