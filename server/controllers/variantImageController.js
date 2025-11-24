import { variantImages } from "../db/schema.js";
import { productVariants } from "../db/schema.js";
import { db } from "../db/sql.js";
import { eq } from "drizzle-orm";

/**
 * @desc Upload multiple variant images
 * @route POST /api/variant-images/:variantId
 */
export const addVariantImages = async (req, res) => {
    try {
        const { variantId } = req.params;

        if (!variantId) return res.status(400).json({ error: "Variant ID is required" });
        if (!req.files || req.files.length === 0)
            return res.status(400).json({ error: "No image files uploaded" });

        let primaryIndex = Number(req.body.primaryIndex) || 0;

        const baseUrl = `${req.protocol}://${req.get("host")}`;

        const imageRecords = req.files.map((file, index) => ({
            variantId: Number(variantId),
            imageUrl: `${baseUrl}/uploads/variants/${file.filename}`,
            altText: file.originalname || null,
            isPrimary: index === primaryIndex,
        }));

        const insertedImages = await db.insert(variantImages).values(imageRecords).returning();

        const primaryImage = insertedImages.find((img) => img.isPrimary);
        if (primaryImage && primaryImage.imageUrl) {
            await db
                .update(productVariants)
                .set({ imageUrl: primaryImage.imageUrl })
                .where(eq(productVariants.id, Number(variantId)));
        }

        res.status(201).json({ message: "Variant images uploaded successfully", images: insertedImages });
    } catch (error) {
        console.error("Error uploading variant images:", error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc Get all images for a specific variant
 * @route GET /api/variant-images/:variantId
 */
export const getVariantImages = async (req, res) => {
    try {
        const { variantId } = req.params;

        const images = await db
            .select()
            .from(variantImages)
            .where(eq(variantImages.variantId, Number(variantId)));

        res.status(200).json(images);
    } catch (error) {
        console.error("Error fetching variant images:", error);
        res.status(500).json({ error: "Error fetching variant images" });
    }
};

/**
 * @desc Set one image as primary for a variant
 * @route PUT /api/variant-images/:imageId/primary
 */
export const setPrimaryImage = async (req, res) => {
    try {
        const { imageId } = req.params;

        // Fetch image info
        const [image] = await db
            .select()
            .from(variantImages)
            .where(eq(variantImages.id, Number(imageId)));

        if (!image) {
            return res.status(404).json({ error: "Image not found" });
        }

        // Unset all other primary images for this variant
        await db
            .update(variantImages)
            .set({ isPrimary: false })
            .where(eq(variantImages.variantId, image.variantId));

        // Set this one as primary
        await db
            .update(variantImages)
            .set({ isPrimary: true })
            .where(eq(variantImages.id, Number(imageId)));

        res.status(200).json({ message: "Primary image set successfully" });
    } catch (error) {
        console.error("Error setting primary image:", error);
        res.status(500).json({ error: "Error setting primary image" });
    }
};

/**
 * @desc Delete a specific variant image
 * @route DELETE /api/variant-images/:imageId
 */
export const deleteVariantImage = async (req, res) => {
    try {
        const { id } = req.params; // ensure param name matches your route
        const imageId = Number(id);

        if (isNaN(imageId)) {
            return res.status(400).json({ error: "Invalid image ID" });
        }

        await db.delete(variantImages).where(eq(variantImages.id, imageId));

        res.status(200).json({ message: "Variant image deleted successfully" });
    } catch (error) {
        console.error("Error deleting variant image:", error);
        res.status(500).json({ error: "Error deleting variant image" });
    }
};