import { db } from "../db/sql.js";
import { coupons, couponUsage } from "../db/schema.js";
import { eq, and, gte, lte, sql } from "drizzle-orm";


export const createCoupon = async (req, res) => {
    try {
        const {
            code,
            description,
            discountType,
            discountValue,
            minOrderAmount,
            maxDiscountAmount,
            usageLimit,
            usagePerUser,
            validFrom,
            validUntil,
            applicableCategories,
            applicableProducts,
        } = req.body;

        const newCoupon = await db.insert(coupons).values({
            code,
            description,
            discountType,
            discountValue,
            minOrderAmount,
            maxDiscountAmount,
            usageLimit,
            usagePerUser,
            validFrom: new Date(validFrom), // ✅ convert string to Date
            validUntil: new Date(validUntil), // ✅ convert string to Date
            applicableCategories,
            applicableProducts,
        }).returning();

        res.status(201).json({
            success: true,
            message: "Coupon created successfully",
            data: newCoupon[0],
        });
    } catch (error) {
        console.error("Error creating coupon:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};


// ✅ Get All Coupons
export const getAllCoupons = async (req, res) => {
    try {
        const list = await db.select().from(coupons);
        res.json({ success: true, data: list });
    } catch (error) {
        console.error("Error fetching coupons:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Get Coupon by ID
export const getCouponById = async (req, res) => {
    try {
        const { id } = req.params;
        const found = await db.select().from(coupons).where(eq(coupons.id, id));
        if (!found.length)
            return res.status(404).json({ success: false, message: "Coupon not found" });
        res.json({ success: true, data: found[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Update Coupon
export const updateCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const updated = await db
            .update(coupons)
            .set({ ...updates, updatedAt: new Date() })
            .where(eq(coupons.id, id))
            .returning();
        res.json({ success: true, data: updated[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Delete Coupon
export const deleteCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        await db.delete(coupons).where(eq(coupons.id, id));
        res.json({ success: true, message: "Coupon deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Filter Active / Expired Coupons
export const getCouponsByStatus = async (req, res) => {
    try {
        const now = new Date();
        const { type } = req.query; // active | expired

        let condition;
        if (type === "active") condition = and(eq(coupons.isActive, true), gte(coupons.validUntil, now));
        else if (type === "expired") condition = lte(coupons.validUntil, now);

        const list = await db.select().from(coupons).where(condition);
        res.json({ success: true, data: list });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Record Coupon Usage (when order placed)
export const recordCouponUsage = async (req, res) => {
    try {
        const { couponId, userId, orderId, discountAmount } = req.body;

        // increment usage count
        await db
            .update(coupons)
            .set({ usedCount: db.raw(`${coupons.usedCount} + 1`) })
            .where(eq(coupons.id, couponId));

        // insert usage
        const usage = await db
            .insert(couponUsage)
            .values({ couponId, userId, orderId, discountAmount })
            .returning();

        res.json({ success: true, data: usage[0] });
    } catch (error) {
        console.error("Error recording coupon usage:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Coupon Usage Report (Admin)
export const getCouponUsageReport = async (req, res) => {
    try {
        const result = await db
            .select({
                couponId: couponUsage.couponId,
                code: coupons.code,
                discountType: coupons.discountType,
                usageCount: sql`COUNT(${couponUsage.id})`,
                totalDiscount: sql`SUM(${couponUsage.discountAmount})`,
            })
            .from(couponUsage)
            .leftJoin(coupons, eq(coupons.id, couponUsage.couponId))
            .groupBy(couponUsage.couponId, coupons.code, coupons.discountType);

        res.json({ success: true, data: result });
    } catch (error) {
        console.error("🔥 Error fetching coupon usage report:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};