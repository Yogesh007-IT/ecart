import { db } from "../db/sql.js";
import { productVariants } from "../db/schema.js";
import { eq } from "drizzle-orm";

// 🧩 Create a new product variant
// POST /api/product-variants
export const createProductVariant = async (req, res) => {
    try {
        const productId = Number(req.body.productId);
        const name = req.body.name;
        const selectedAttributes = req.body.selectedAttributes
            ? JSON.parse(req.body.selectedAttributes)
            : [];
        const price = Number(req.body.price);
        const stock = Number(req.body.stock) || 0;
        const isActive = req.body.isActive === "true" || req.body.isActive === true;

        if (!productId || !name || !price) {
            return res.status(400).json({ message: "productId, name, and price are required" });
        }

        const newVariant = await db
            .insert(productVariants)
            .values({ productId, name, selectedAttributes, price, stock, isActive })
            .returning();

        res.status(201).json(newVariant[0]);
    } catch (error) {
        console.error("Error creating variant:", error);
        res.status(500).json({ message: "Failed to create variant" });
    }
};

// 📦 Get all variants for a product
export const getProductVariants = async (req, res) => {
    try {
        const { productId } = req.query;

        const query = productId
            ? db.select().from(productVariants).where(eq(productVariants.productId, Number(productId)))
            : db.select().from(productVariants);

        const variants = await query;
        res.json(variants);
    } catch (error) {
        console.error("Error fetching variants:", error);
        res.status(500).json({ message: "Failed to fetch variants" });
    }
};

// 🔍 Get a single variant by ID
export const getVariantById = async (req, res) => {
    try {
        const { id } = req.params;
        const variant = await db
            .select()
            .from(productVariants)
            .where(eq(productVariants.id, Number(id)));

        if (!variant.length) return res.status(404).json({ message: "Variant not found" });

        res.json(variant[0]);
    } catch (error) {
        console.error("Error fetching variant:", error);
        res.status(500).json({ message: "Failed to fetch variant" });
    }
};

// ✏️ Update a variant
export const updateProductVariant = async (req, res) => {
    try {
        const { id } = req.params;

        const name = req.body.name || "";
        const color = req.body.color || null;
        const size = req.body.size || null;
        const material = req.body.material || null;
        const price = Number(req.body.price) || 0;
        const stock = Number(req.body.stock) || 0;
        const isActive = req.body.isActive === "true" || req.body.isActive === true;

        // Parse selectedAttributes if sent
        const selectedAttributes = req.body.selectedAttributes
            ? JSON.parse(req.body.selectedAttributes)
            : [];

        // Handle images if any
        const files = req.files || [];
        const baseUrl = `${req.protocol}://${req.get("host")}/uploads/variants`;
        let imageUrl = null;
        if (files.length > 0) {
            imageUrl = `${baseUrl}/${files[0].filename}`;
        }

        const updated = await db
            .update(productVariants)
            .set({
                name,
                color,
                size,
                material,
                imageUrl,
                price,
                stock,
                isActive,
                selectedAttributes, // ✅ save selected attributes
                updatedAt: new Date(),
            })
            .where(eq(productVariants.id, Number(id)))
            .returning();

        if (!updated.length) return res.status(404).json({ message: "Variant not found" });

        res.json(updated[0]);
    } catch (error) {
        console.error("Error updating variant:", error);
        res.status(500).json({ message: "Failed to update variant" });
    }
};

// 🗑️ Delete a variant
export const deleteProductVariant = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await db
            .delete(productVariants)
            .where(eq(productVariants.id, Number(id)))
            .returning();

        if (!deleted.length) return res.status(404).json({ message: "Variant not found" });

        res.json({ message: "Variant deleted successfully" });
    } catch (error) {
        console.error("Error deleting variant:", error);
        res.status(500).json({ message: "Failed to delete variant" });
    }
};
