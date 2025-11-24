import { db } from "../db/sql.js";
import { cart, cartItems, products, productVariants, productImages } from "../db/schema.js";
import { eq, and } from "drizzle-orm";


// 🛒 Create or fetch user/session cart
export const getOrCreateCart = async (req, res) => {
    try {
        const { userId, sessionId } = req.body;
        const condition = userId ? eq(cart.userId, userId) : eq(cart.sessionId, sessionId);

        let [existingCart] = await db.select().from(cart).where(condition).limit(1);

        if (!existingCart) {
            [existingCart] = await db.insert(cart).values({ userId, sessionId }).returning();
        }

        res.json(existingCart);
    } catch (err) {
        console.error("❌ getOrCreateCart error:", err);
        res.status(500).json({ error: "Failed to get or create cart" });
    }
};

// ➕ Add item to cart (supports full variant JSON)
export const addToCart = async (req, res) => {
    try {
        const { cartId, productId, variantData, quantity, price } = req.body; // ✅ match frontend

        if (!cartId || !productId) {
            return res.status(400).json({ message: "cartId and productId are required" });
        }

        const finalPrice = price ?? variantData?.price ?? 0; // optional fallback

        await db.insert(cartItems).values({
            cartId,
            productId,
            variantData: variantData || null, // ✅ now store full JSON
            quantity: quantity || 1,
            price: finalPrice,
        });

        res.json({ message: "Item added to cart" });
    } catch (error) {
        console.error("❌ addToCart error:", error);
        res.status(500).json({ message: "Failed to add to cart", error: error.message });
    }
};

// 🧾 Get all cart items (include product + variant + primary image)
export const getCartItems = async (req, res) => {
    try {
        const { cartId } = req.params;

        const items = await db
            .select({
                id: cartItems.id,
                cartId: cartItems.cartId,
                productId: cartItems.productId,
                variantData: cartItems.variantData,
                quantity: cartItems.quantity,
                price: cartItems.price,
                productName: products.name,
                imageUrl: productImages.imageUrl,
            })
            .from(cartItems)
            .leftJoin(products, eq(products.id, cartItems.productId))
            .leftJoin(
                productImages,
                and(eq(productImages.productId, cartItems.productId), eq(productImages.isPrimary, true))
            )
            .where(eq(cartItems.cartId, Number(cartId)));

        // Calculate total
        const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

        // Format response
        const result = {
            cartId: Number(cartId),
            total: total.toFixed(2),
            items: items.map((i) => ({
                id: i.id,
                productId: i.productId,
                quantity: i.quantity,
                price: i.price,
                subtotal: (Number(i.price) * i.quantity).toFixed(2),
                product: {
                    name: i.productName,
                    image: i.imageUrl || null,
                },
                variant: i.variantData || null, // return full variant JSON
            })),
        };

        res.json(result);
    } catch (err) {
        console.error("❌ getCartItems error:", err);
        res.status(500).json({ error: "Failed to fetch cart items" });
    }
};

// 🗑️ Remove item from cart
export const removeCartItem = async (req, res) => {
    try {
        const { itemId } = req.params;
        await db.delete(cartItems).where(eq(cartItems.id, itemId));
        res.json({ message: "Item removed" });
    } catch (err) {
        console.error("❌ removeCartItem error:", err);
        res.status(500).json({ error: "Failed to remove item" });
    }
};

// ❌ Clear entire cart
export const clearCart = async (req, res) => {
    try {
        const { cartId } = req.params;
        await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
        res.json({ message: "Cart cleared" });
    } catch (err) {
        console.error("❌ clearCart error:", err);
        res.status(500).json({ error: "Failed to clear cart" });
    }
};

// 📝 Update quantity of a cart item
export const updateCartItemQuantity = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).json({ error: "Quantity must be at least 1" });
        }

        const [existing] = await db.select().from(cartItems).where(eq(cartItems.id, Number(itemId))).limit(1);
        if (!existing) return res.status(404).json({ error: "Item not found" });

        await db.update(cartItems)
            .set({ quantity, updatedAt: new Date() })
            .where(eq(cartItems.id, Number(itemId)));

        res.json({ message: "Quantity updated successfully", itemId, quantity });
    } catch (err) {
        console.error("❌ updateCartItemQuantity error:", err);
        res.status(500).json({ error: "Failed to update quantity" });
    }
};
