import fs from "fs";
import path from "path";
import multer from "multer";
import { eq, desc,or, like } from "drizzle-orm";
import { db } from "../db/sql.js";
import { products, productImages } from "../db/schema.js";

// ✅ Setup upload folder
const uploadDir = path.join(process.cwd(), "uploads", "products");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// ✅ Configure multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, unique);
    },
});

export const upload = multer({ storage });

/* ---------------------------------------------
   CREATE PRODUCT
--------------------------------------------- */
export const createProduct = async (req, res) => {
    try {
        const data = req.body;

        const [newProduct] = await db
            .insert(products)
            .values({
                name: data.name,
                slug: data.slug,
                description: data.description,
                shortDescription: data.shortDescription,
                sku: data.sku,
                price: data.price,
                comparePrice: data.comparePrice,
                costPrice: data.costPrice,
                categoryId: data.categoryId ? Number(data.categoryId) : null,
                brandId: data.brandId ? Number(data.brandId) : null,
                stock: data.stock,
                lowStockThreshold: data.lowStockThreshold,
                weight: data.weight,
                isFeatured: data.isFeatured === "true" || data.isFeatured === true,
                isActive: data.isActive === "true" || data.isActive === true,
                metaTitle: data.metaTitle,
                metaDescription: data.metaDescription,
                createdAt: new Date(),
                updatedAt: new Date(),
            })
            .returning();

        res.status(201).json(newProduct);
    } catch (err) {
        console.error("❌ Error creating product:", err);
        res.status(500).json({ error: "Failed to create product" });
    }
};

/* ---------------------------------------------
   GET ALL PRODUCTS (with images)
--------------------------------------------- */
export const getProducts = async (req, res) => {
    try {
        const allProducts = await db
            .select()
            .from(products)
            .orderBy(desc(products.id));

        // Fetch all images
        const allImages = await db.select().from(productImages);

        // ✅ Attach related images
        const result = allProducts.map((product) => ({
            ...product,
            images: allImages.filter((img) => img.productId === product.id),
        }));

        res.json(result);
    } catch (err) {
        console.error("❌ Error fetching products:", err);
        res.status(500).json({ error: "Failed to fetch products" });
    }
};

/* ---------------------------------------------
   GET PRODUCT BY ID (with images)
--------------------------------------------- */
export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const [productData] = await db
            .select()
            .from(products)
            .where(eq(products.id, Number(id)));

        if (!productData) {
            return res.status(404).json({ error: "Product not found" });
        }

        // ✅ fetch images
        const imageList = await db
            .select()
            .from(productImages)
            .where(eq(productImages.productId, Number(id)));

        res.json({ ...productData, images: imageList });
    } catch (err) {
        console.error("❌ Error fetching product by ID:", err);
        res.status(500).json({ error: "Failed to fetch product" });
    }
};

/* ---------------------------------------------
   UPDATE PRODUCT
--------------------------------------------- */
export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;

        const [updated] = await db
            .update(products)
            .set({
                name: data.name,
                slug: data.slug,
                description: data.description,
                shortDescription: data.shortDescription,
                sku: data.sku,
                price: data.price,
                comparePrice: data.comparePrice,
                costPrice: data.costPrice,
                categoryId: data.categoryId ? Number(data.categoryId) : null,
                brandId: data.brandId ? Number(data.brandId) : null,
                stock: data.stock,
                lowStockThreshold: data.lowStockThreshold,
                weight: data.weight,
                isFeatured: data.isFeatured === "true" || data.isFeatured === true,
                isActive: data.isActive === "true" || data.isActive === true,
                metaTitle: data.metaTitle,
                metaDescription: data.metaDescription,
                updatedAt: new Date(),
            })
            .where(eq(products.id, Number(id)))
            .returning();

        res.json(updated);
    } catch (err) {
        console.error("❌ Error updating product:", err);
        res.status(500).json({ error: "Failed to update product" });
    }
};

/* ---------------------------------------------
   DELETE PRODUCT
--------------------------------------------- */
export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        // ✅ Delete related images first
        await db.delete(productImages).where(eq(productImages.productId, Number(id)));
        await db.delete(products).where(eq(products.id, Number(id)));

        res.json({ success: true });
    } catch (err) {
        console.error("❌ Error deleting product:", err);
        res.status(500).json({ error: "Failed to delete product" });
    }
};

/* ---------------------------------------------
   UPLOAD PRODUCT IMAGES
--------------------------------------------- */
/* ---------------------------------------------
   UPLOAD PRODUCT IMAGES (auto primary)
--------------------------------------------- */
export const uploadProductImages = async (req, res) => {
    try {
        const { id } = req.params;
        const { primaryImage } = req.body; // ✅ from frontend

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: "No images uploaded" });
        }

        const baseUrl = `${req.protocol}://${req.get("host")}`;

        // ✅ Save images to DB
        const imageRecords = req.files.map((file, index) => ({
            productId: Number(id),
            imageUrl: `${baseUrl}/uploads/products/${file.filename}`,
            altText: file.originalname,
            displayOrder: index,
            isPrimary: file.originalname === primaryImage,
            createdAt: new Date(),
        }));

        await db.insert(productImages).values(imageRecords);

        res.json({ success: true, images: imageRecords });
    } catch (error) {
        console.error("❌ Error uploading product images:", error);
        res.status(500).json({ error: "Failed to upload images" });
    }
};

// 🧩 Delete product image (file + DB)
export const deleteProductImage = async (req, res) => {
    try {
        const filename = decodeURIComponent(req.params.filename);
        const filePath = path.join(process.cwd(), "uploads", "products", filename);

        console.log("🧩 Attempting to delete file:", filePath);

        // ✅ Delete from disk (if exists)
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`🗑️ Deleted file: ${filename}`);
        } else {
            console.warn("⚠️ File not found on disk, continuing to DB delete.");
        }

        // ✅ Delete from DB
        const relPath = `/uploads/products/${filename}`;
        const fullUrl = `http://localhost:5002${relPath}`;

        const deleted = await db
            .delete(productImages)
            .where(or(eq(productImages.imageUrl, relPath), eq(productImages.imageUrl, fullUrl)))
            .returning();

        if (deleted.length === 0) {
            console.log("⚠️ No DB record found for:", filename);
            return res.status(404).json({ message: "No database record found" });
        }

        console.log("🗄️ Deleted DB record:", deleted);

        res.json({
            message: "Image deleted successfully from server and database",
            deleted,
        });
    } catch (error) {
        console.error("❌ Error deleting image:", error);
        res.status(500).json({ message: "Server error deleting image" });
    }
};

export const setPrimaryImage = async (req, res) => {
    const { id, filename } = req.params;

    try {
        // 1️⃣ Reset all images for this product
        await db
            .update(productImages)
            .set({ isPrimary: false })
            .where(eq(productImages.productId, Number(id)));

        // 2️⃣ Set selected image as primary
        const [updatedImage] = await db
            .update(productImages)
            .set({ isPrimary: true })
            .where(
                like(productImages.imageUrl, `%${filename}`)
            )
            .returning();

        if (!updatedImage) {
            return res.status(404).json({ message: "Image not found for this product" });
        }

        res.json({ message: "Primary image updated successfully", image: updatedImage });
    } catch (err) {
        console.error("❌ Error setting primary image:", err);
        res.status(500).json({ message: "Internal server error" });
    }
};