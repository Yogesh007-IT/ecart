import { eq } from "drizzle-orm";
import { db } from "../db/sql.js";
import { brands } from "../db/schema.js";
import slugify from "slugify";

/** ✅ Get all brands */
export const getBrands = async (req, res) => {
    try {
        const result = await db.select().from(brands).orderBy(brands.id);
        res.json(result);
    } catch (err) {
        console.error("❌ Error fetching brands:", err);
        res.status(500).json({ message: "Failed to fetch brands", error: err.message });
    }
};

/** ✅ Create a new brand */
export const createBrand = async (req, res) => {
    try {
        const { name, description = null, website = null, is_active = true } = req.body;

        if (!name?.trim()) {
            return res.status(400).json({ message: "Brand name is required" });
        }

        const slug = slugify(name, { lower: true, strict: true });

        const [newBrand] = await db
            .insert(brands)
            .values({
                name,
                slug,
                description,
                website,
                is_active,
                created_at: new Date(),
                updated_at: new Date(),
            })
            .returning();

        res.status(201).json(newBrand);
    } catch (err) {
        console.error("❌ Error creating brand:", err);
        res.status(500).json({ message: "Failed to create brand", error: err.message });
    }
};

/** ✅ Update brand */
export const updateBrand = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, website, is_active } = req.body;
        const slug = name ? slugify(name, { lower: true, strict: true }) : undefined;

        const [updated] = await db
            .update(brands)
            .set({
                ...(name && { name }),
                ...(slug && { slug }),
                ...(description !== undefined && { description }),
                ...(website !== undefined && { website }),
                ...(is_active !== undefined && { is_active }),
                updated_at: new Date(),
            })
            .where(eq(brands.id, Number(id)))
            .returning();

        if (!updated) return res.status(404).json({ message: "Brand not found" });
        res.json(updated);
    } catch (err) {
        console.error("❌ Error updating brand:", err);
        res.status(500).json({ message: "Failed to update brand", error: err.message });
    }
};

/** ✅ Delete brand */
export const deleteBrand = async (req, res) => {
    try {
        const { id } = req.params;
        const [deleted] = await db
            .delete(brands)
            .where(eq(brands.id, Number(id)))
            .returning();

        if (!deleted) return res.status(404).json({ message: "Brand not found" });
        res.json({ message: "Brand deleted successfully" });
    } catch (err) {
        console.error("❌ Error deleting brand:", err);
        res.status(500).json({ message: "Failed to delete brand", error: err.message });
    }
};
