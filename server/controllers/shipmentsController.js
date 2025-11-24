import { db } from "../db/sql.js";
import { shipments } from "../db/schema.js";
import { eq } from "drizzle-orm";

// ✅ Get all shipments
export const getShipments = async (req, res) => {
    try {
        const list = await db.select().from(shipments);
        res.json({ success: true, data: list });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Get single shipment
export const getShipmentById = async (req, res) => {
    try {
        const { id } = req.params;
        const [shipment] = await db.select().from(shipments).where(eq(shipments.id, id));
        if (!shipment) return res.status(404).json({ success: false, message: "Shipment not found" });
        res.json({ success: true, data: shipment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Create shipment
export const createShipment = async (req, res) => {
    try {
        const { orderId, shippingMethodId, trackingNumber, carrier, shippedAt, deliveredAt, estimatedDelivery, status, trackingUrl } = req.body;
        const [shipment] = await db
            .insert(shipments)
            .values({
                orderId,
                shippingMethodId,
                trackingNumber,
                carrier,
                shippedAt: shippedAt ? new Date(shippedAt) : null,
                deliveredAt: deliveredAt ? new Date(deliveredAt) : null,
                estimatedDelivery: estimatedDelivery ? new Date(estimatedDelivery) : null,
                status,
                trackingUrl,
            })
            .returning();
        res.json({ success: true, data: shipment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Update shipment
export const updateShipment = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;
        const [updated] = await db.update(shipments).set(data).where(eq(shipments.id, id)).returning();
        res.json({ success: true, data: updated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Delete shipment
export const deleteShipment = async (req, res) => {
    try {
        const { id } = req.params;
        await db.delete(shipments).where(eq(shipments.id, id));
        res.json({ success: true, message: "Shipment deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
