import { db } from "../db/sql.js";
import { shippingMethods } from "../db/schema.js";
import { eq } from "drizzle-orm";

// ✅ Get all shipping methods
export const getShippingMethods = async (req, res) => {
    try {
        const methods = await db.select().from(shippingMethods);
        res.json({ success: true, data: methods });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Get single shipping method
export const getShippingMethodById = async (req, res) => {
    try {
        const { id } = req.params;
        const [method] = await db.select().from(shippingMethods).where(eq(shippingMethods.id, id));
        if (!method) return res.status(404).json({ success: false, message: "Shipping method not found" });
        res.json({ success: true, data: method });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Create shipping method
export const createShippingMethod = async (req, res) => {
    try {
        const { name, description, price, estimatedDays, isActive, freeShippingThreshold } = req.body;
        const [method] = await db
            .insert(shippingMethods)
            .values({ name, description, price, estimatedDays, isActive, freeShippingThreshold })
            .returning();
        res.json({ success: true, data: method });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Update shipping method
export const updateShippingMethod = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;
        const [updated] = await db.update(shippingMethods).set(data).where(eq(shippingMethods.id, id)).returning();
        res.json({ success: true, data: updated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Delete shipping method
export const deleteShippingMethod = async (req, res) => {
    try {
        const { id } = req.params;
        await db.delete(shippingMethods).where(eq(shippingMethods.id, id));
        res.json({ success: true, message: "Shipping method deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
