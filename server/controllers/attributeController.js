import { eq } from "drizzle-orm";
import { db } from "../db/sql.js";
import { attributes } from "../db/schema.js";

/** ✅ Normalize attributes for frontend */
const normalizeAttribute = (attr) => ({
    ...attr,
    displayName: attr.displayName || "",
    isActive: attr.isActive ?? true,
});

/** ✅ Get all attributes */
export const getAttributes = async (req, res) => {
    try {
        const result = await db.select().from(attributes).orderBy(attributes.id);
        res.json(result.map(normalizeAttribute));
    } catch (err) {
        console.error("❌ Error fetching attributes:", err);
        res.status(500).json({ message: "Failed to fetch attributes", error: err.message });
    }
};

/** ✅ Create new attribute */
export const createAttribute = async (req, res) => {
    try {
        const { name, displayName, isActive = true } = req.body;

        if (!name?.trim() || !displayName?.trim()) {
            return res.status(400).json({ message: "Name and display name are required" });
        }

        const [newAttr] = await db
            .insert(attributes)
            .values({
                name,
                displayName,
                isActive,
                createdAt: new Date(),
            })
            .returning();

        res.status(201).json(normalizeAttribute(newAttr));
    } catch (err) {
        console.error("❌ Error creating attribute:", err);
        res.status(500).json({ message: "Failed to create attribute", error: err.message });
    }
};

/** ✅ Update attribute */
export const updateAttribute = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, displayName, isActive } = req.body;

        const [updatedAttr] = await db
            .update(attributes)
            .set({
                ...(name && { name }),
                ...(displayName && { displayName }),
                ...(isActive !== undefined && { isActive }),
            })
            .where(eq(attributes.id, Number(id)))
            .returning();

        if (!updatedAttr) {
            return res.status(404).json({ message: "Attribute not found" });
        }

        res.json(normalizeAttribute(updatedAttr));
    } catch (err) {
        console.error("❌ Error updating attribute:", err);
        res.status(500).json({ message: "Failed to update attribute", error: err.message });
    }
};

/** ✅ Delete attribute */
export const deleteAttribute = async (req, res) => {
    try {
        const { id } = req.params;

        const [deletedAttr] = await db
            .delete(attributes)
            .where(eq(attributes.id, Number(id)))
            .returning();

        if (!deletedAttr) {
            return res.status(404).json({ message: "Attribute not found" });
        }

        res.json({ message: "✅ Attribute deleted successfully" });
    } catch (err) {
        console.error("❌ Error deleting attribute:", err);
        res.status(500).json({ message: "Failed to delete attribute", error: err.message });
    }
};
