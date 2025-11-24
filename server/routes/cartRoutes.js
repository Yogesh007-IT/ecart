import express from "express";
import {
    getOrCreateCart,
    addToCart,
    getCartItems,
    removeCartItem,
    clearCart, updateCartItemQuantity,
} from "../controllers/cartController.js";

const router = express.Router();

router.post("/", getOrCreateCart);
router.post("/items", addToCart);
router.get("/:cartId/items", getCartItems);
router.delete("/items/:itemId", removeCartItem);
router.delete("/:cartId/clear", clearCart);
router.put("/items/:itemId", updateCartItemQuantity);


export default router;
