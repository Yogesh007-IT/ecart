import { eq } from "drizzle-orm";
import { db } from "../db/sql.js";
import { categories, products, productImages } from "../db/schema.js";
import slugify from "slugify";
import path from "path";
import fs from "fs";

/* -------------------------------------------------------------------------- */
/* ✅ Normalize data for frontend                                             */
/* -------------------------------------------------------------------------- */
const normalizeCategory = (cat) => ({
    ...cat,
    description: cat.description ?? "",
    image: cat.image ?? "",
    icon: cat.icon ?? "",
    metaTitle: cat.metaTitle ?? "",
    metaDescription: cat.metaDescription ?? "",
    displayOrder: cat.displayOrder ?? 0,
    parentId: cat.parentId ?? null,
});

/* -------------------------------------------------------------------------- */
/* ✅ Upload directory setup                                                  */
/* -------------------------------------------------------------------------- */
const uploadDir = path.join(process.cwd(), "uploads", "categories");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

/* -------------------------------------------------------------------------- */
/* ✅ Get full host URL                                                       */
/* -------------------------------------------------------------------------- */
const getFullImageUrl = (req, filePath) => {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    return `${baseUrl}${filePath.startsWith("/") ? filePath : `/${filePath}`}`;
};

/* -------------------------------------------------------------------------- */
/* ✅ Get all categories                                                      */
/* -------------------------------------------------------------------------- */
export const getCategories = async (req, res) => {
    try {
        const allCategories = await db.select().from(categories).orderBy(categories.id);
        const allProducts = await db.select().from(products);
        const allImages = await db.select().from(productImages);

        const categoriesWithProducts = allCategories.map((cat) => {
            const catProducts = allProducts
                .filter((product) => product.categoryId === cat.id)
                .map((product) => ({
                    ...product,
                    images: allImages.filter((img) => img.productId === product.id),
                }));

            return {
                ...cat,
                products: catProducts,
            };
        });

        res.json(categoriesWithProducts);
    } catch (err) {
        console.error("❌ Error fetching categories:", err);
        res.status(500).json({ message: "Failed to fetch categories", error: err.message });
    }
};

/* -------------------------------------------------------------------------- */
/* ✅ Create category                                                         */
/* -------------------------------------------------------------------------- */
export const createCategory = async (req, res) => {
    try {
        const {
            name,
            description = "",
            parent_id = null,
            image = "",
            icon = "",
            is_active = true,
            display_order = 0,
            meta_title = "",
            meta_description = "",
        } = req.body;

        if (!name?.trim()) return res.status(400).json({ message: "Category name is required" });

        const slug = slugify(name, { lower: true, strict: true });

        const [newCategory] = await db
            .insert(categories)
            .values({
                name,
                slug,
                description,
                parentId: parent_id,
                image,
                icon,
                isActive: is_active,
                displayOrder: display_order,
                metaTitle: meta_title,
                metaDescription: meta_description,
                createdAt: new Date(),
                updatedAt: new Date(),
            })
            .returning();

        res.status(201).json(normalizeCategory(newCategory));
    } catch (err) {
        console.error("❌ Error creating category:", err);
        res.status(500).json({ message: "Failed to create category", error: err.message });
    }
};

/* -------------------------------------------------------------------------- */
/* ✅ Update category                                                         */
/* -------------------------------------------------------------------------- */
export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            description,
            parent_id,
            image,
            icon,
            is_active,
            display_order,
            meta_title,
            meta_description,
        } = req.body;

        const slug = name ? slugify(name, { lower: true, strict: true }) : undefined;

        const [updatedCategory] = await db
            .update(categories)
            .set({
                ...(name && { name }),
                ...(slug && { slug }),
                ...(description !== undefined && { description }),
                ...(parent_id !== undefined && { parentId: parent_id }),
                ...(image !== undefined && { image }),
                ...(icon !== undefined && { icon }),
                ...(is_active !== undefined && { isActive: is_active }),
                ...(display_order !== undefined && { displayOrder: display_order }),
                ...(meta_title !== undefined && { metaTitle: meta_title }),
                ...(meta_description !== undefined && { metaDescription: meta_description }),
                updatedAt: new Date(),
            })
            .where(eq(categories.id, Number(id)))
            .returning();

        if (!updatedCategory) return res.status(404).json({ message: "Category not found" });

        res.json(normalizeCategory(updatedCategory));
    } catch (err) {
        console.error("❌ Error updating category:", err);
        res.status(500).json({ message: "Failed to update category", error: err.message });
    }
};

/* -------------------------------------------------------------------------- */
/* ✅ Delete category                                                         */
/* -------------------------------------------------------------------------- */
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const [deletedCategory] = await db
            .delete(categories)
            .where(eq(categories.id, Number(id)))
            .returning();

        if (!deletedCategory) return res.status(404).json({ message: "Category not found" });

        res.json({ message: "✅ Category deleted successfully" });
    } catch (err) {
        console.error("❌ Error deleting category:", err);
        res.status(500).json({ message: "Failed to delete category", error: err.message });
    }
};

/* -------------------------------------------------------------------------- */
/* ✅ Upload category image                                                   */
/* -------------------------------------------------------------------------- */
export const uploadCategoryImage = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });

        const filePath = `/uploads/categories/${req.file.filename}`;
        const fullUrl = getFullImageUrl(req, filePath);

        res.status(200).json({ url: fullUrl });
    } catch (err) {
        console.error("❌ Error uploading category image:", err);
        res.status(500).json({ message: "Failed to upload image", error: err.message });
    }
};
