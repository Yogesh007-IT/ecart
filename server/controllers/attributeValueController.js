import { db } from "../db/sql.js";
import { attributeValues } from "../db/schema.js";
import { eq } from "drizzle-orm";

/** ✅ Get all attribute values */
export const getAllAttributeValues = async (req, res) => {
    try {
        const values = await db.select().from(attributeValues);
        res.json(values);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch attribute values" });
    }
};

/** ✅ Get single attribute value by ID */
export const getAttributeValueById = async (req, res) => {
    try {
        const { id } = req.params;
        const [value] = await db
            .select()
            .from(attributeValues)
            .where(eq(attributeValues.id, Number(id)));

        if (!value) return res.status(404).json({ error: "Not found" });
        res.json(value);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch attribute value" });
    }
};

/** ✅ Create a new attribute value */
export const createAttributeValue = async (req, res) => {
    try {
        const { attributeId, value, displayValue, colorCode } = req.body;
        if (!attributeId || !value || !displayValue)
            return res.status(400).json({ error: "Missing required fields" });

        const [newVal] = await db
            .insert(attributeValues)
            .values({ attributeId, value, displayValue, colorCode })
            .returning();

        res.status(201).json(newVal);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to create attribute value" });
    }
};

/** ✅ Update an attribute value */
export const updateAttributeValue = async (req, res) => {
    try {
        const { id } = req.params;
        const { attributeId, value, displayValue, colorCode } = req.body;

        const [updated] = await db
            .update(attributeValues)
            .set({ attributeId, value, displayValue, colorCode })
            .where(eq(attributeValues.id, Number(id)))
            .returning();

        if (!updated) return res.status(404).json({ error: "Not found" });
        res.json(updated);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update attribute value" });
    }
};

/** ✅ Delete an attribute value */
export const deleteAttributeValue = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await db
            .delete(attributeValues)
            .where(eq(attributeValues.id, Number(id)))
            .returning();

        if (deleted.length === 0)
            return res.status(404).json({ error: "Not found" });

        res.json({ message: "Deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to delete attribute value" });
    }
};
