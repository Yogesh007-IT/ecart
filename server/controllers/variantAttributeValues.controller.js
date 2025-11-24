import { db } from "../db/sql.js";
import { eq } from "drizzle-orm";
import { variantAttributeValues } from "../db/schema.js";

// ✅ Create new link (assign attribute value to a variant)
export const createVariantAttributeValue = async (req, res) => {
    try {
        const { variantId, attributeValueId } = req.body;

        if (!variantId || !attributeValueId) {
            return res.status(400).json({ error: "variantId and attributeValueId are required" });
        }

        const [newRecord] = await db
            .insert(variantAttributeValues)
            .values({ variantId, attributeValueId })
            .returning();

        res.status(201).json(newRecord);
    } catch (error) {
        console.error("Error creating variant-attribute-value:", error);
        res.status(500).json({ error: "Failed to create record" });
    }
};

// ✅ Get all variant-attribute-value records
export const getAllVariantAttributeValues = async (req, res) => {
    try {
        const data = await db.select().from(variantAttributeValues);
        res.json(data);
    } catch (error) {
        console.error("Error fetching variant-attribute-values:", error);
        res.status(500).json({ error: "Failed to fetch data" });
    }
};

// ✅ Get by variantId
export const getByVariantId = async (req, res) => {
    try {
        const { variantId } = req.params;
        const data = await db
            .select()
            .from(variantAttributeValues)
            .where(eq(variantAttributeValues.variantId, Number(variantId)));
        res.json(data);
    } catch (error) {
        console.error("Error fetching variant attributes:", error);
        res.status(500).json({ error: "Failed to fetch variant data" });
    }
};

// ✅ Delete record
export const deleteVariantAttributeValue = async (req, res) => {
    try {
        const { id } = req.params;
        await db
            .delete(variantAttributeValues)
            .where(eq(variantAttributeValues.id, Number(id)));
        res.json({ message: "Record deleted successfully" });
    } catch (error) {
        console.error("Error deleting variant-attribute-value:", error);
        res.status(500).json({ error: "Failed to delete record" });
    }
};
