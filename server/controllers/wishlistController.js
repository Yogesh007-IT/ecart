import { db } from '../db/sql.js';
import { wishlist, products, productImages } from '../db/schema.js';
import { eq, and, sql } from 'drizzle-orm';

// ✅ Get all wishlist items for a user
export const getWishlist = async (req, res) => {
    try {
        const { userId } = req.params;

        const primaryImage = db
            .select({
                productId: productImages.productId,
                imageUrl: productImages.imageUrl,
            })
            .from(productImages)
            .where(eq(productImages.isPrimary, true))
            .as("primaryImage");

        const items = await db
            .select({
                wishlistId: wishlist.id,
                productId: products.id,
                name: products.name,
                slug: products.slug,
                price: products.price,
                comparePrice: products.comparePrice,
                sku: products.sku,
                rating: products.rating,
                reviewCount: products.reviewCount,
                isActive: products.isActive,
                isFeatured: products.isFeatured,
                stock: products.stock,
                shortDescription: products.shortDescription,
                imageUrl: sql`COALESCE(${primaryImage.imageUrl}, (
                                          SELECT ${productImages.imageUrl}
                                          FROM ${productImages}
                                          WHERE ${productImages.productId} = ${products.id}
                                          ORDER BY ${productImages.displayOrder} ASC
                                          LIMIT 1
                                          ))`.as("imageUrl"),
                createdAt: wishlist.createdAt,
            })
            .from(wishlist)
            .innerJoin(products, eq(wishlist.productId, products.id))
            .leftJoin(primaryImage, eq(primaryImage.productId, products.id))
            .where(eq(wishlist.userId, Number(userId)));

        // ✅ Return products in frontend-friendly format
        res.json(
            items.map((i) => ({
                wishlistId: i.wishlistId,
                id: i.productId,
                name: i.name,
                price: i.price,
                shortDescription: i.shortDescription,
                imageUrl: i.imageUrl,
                images: i.imageUrl ? [{ imageUrl: i.imageUrl }] : [],
            }))
        );
    } catch (error) {
        console.error("❌ Error fetching wishlist:", error);
        res.status(500).json({ message: "Failed to get wishlist" });
    }
};

// ✅ Add product to wishlist
export const addToWishlist = async (req, res) => {
    try {
        console.log("📦 Incoming body:", req.body);

        const { userId, productId } = req.body;

        if (!userId || !productId) {
            console.log("❌ Missing userId or productId");
            return res.status(400).json({ message: "userId and productId are required" });
        }

        // ✅ Check duplicates
        const existing = await db
            .select()
            .from(wishlist)
            .where(and(eq(wishlist.userId, Number(userId)), eq(wishlist.productId, Number(productId))));

        if (existing.length > 0) {
            console.log("⚠️ Product already in wishlist");
            return res.status(400).json({ message: "Product already in wishlist" });
        }

        // ✅ Insert new record
        const result = await db
            .insert(wishlist)
            .values({ userId: Number(userId), productId: Number(productId) })
            .returning();

        console.log("✅ Added to wishlist:", result);

        res.status(201).json(result[0]);
    } catch (error) {
        console.error("❌ Error in addToWishlist:", error);
        res.status(500).json({ message: "Failed to add to wishlist", error: error.message });
    }
};

// ✅ Remove product from wishlist
export const removeFromWishlist = async (req, res) => {
    try {
        const { userId, productId } = req.body;

        const result = await db
            .delete(wishlist)
            .where(and(eq(wishlist.userId, userId), eq(wishlist.productId, productId)))
            .returning();

        res.json({ message: 'Removed from wishlist', removed: result.length });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to remove from wishlist' });
    }
};

// ✅ Clear entire wishlist
export const clearWishlist = async (req, res) => {
    try {
        const { userId } = req.params;

        await db.delete(wishlist).where(eq(wishlist.userId, Number(userId)));
        res.json({ message: 'Wishlist cleared' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to clear wishlist' });
    }
};
