"use client";

import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import { toast } from "sonner";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { user } = useAuth();
    const [cartId, setCartId] = useState(null);
    const [cartItems, setCartItems] = useState([]);
    const [cartCount, setCartCount] = useState(0);

    // 🧩 Init cart for user
    const initCart = async () => {
        if (!user?.id) return;
        try {
            const { data } = await api.post("/cart", { userId: user.id });
            if (data?.id) {
                setCartId(data.id);
                await fetchCartItems(data.id);
            }
        } catch (err) {
            console.error("❌ initCart error:", err);
        }
    };

    // 🧩 Fetch items
    const fetchCartItems = async (id = cartId) => {
        if (!id) return;
        try {
            const { data } = await api.get(`/cart/${id}/items`);
            const items = data?.items || [];
            setCartItems(items);
            setCartCount(items.reduce((sum, i) => sum + i.quantity, 0));
        } catch (err) {
            console.error("❌ fetchCartItems error:", err);
        }
    };

    // 🧩 Add item (Fixed)
    const addToCart = async (product) => {
        try {
            let activeCartId = cartId;
            if (!activeCartId) {
                const { data } = await api.post("/cart", { userId: user?.id });
                activeCartId = data?.id;
                setCartId(activeCartId);
            }

            const productId = product.productId || product.id;
            if (!productId) {
                toast.error("Invalid product");
                return;
            }

            await api.post("/cart/items", {
                cartId: activeCartId,
                productId,
                quantity: product.quantity || 1,
                price: product.price,
                variantData: product.variantData || null, // ✅ store variant JSON
            });

            await fetchCartItems(activeCartId);
            toast.success(`${product.name || "Item"} added to cart`);
        } catch (err) {
            console.error("❌ addToCart error:", err);
            toast.error("Failed to add item to cart");
        }
    };

    const updateQuantity = async (itemId, newQty) => {
        if (newQty < 1) return;
        try {
            await api.put(`/cart/items/${itemId}`, { quantity: newQty });
            await fetchCartItems(cartId);
        } catch (err) {
            console.error("❌ updateQuantity error:", err);
        }
    };

    const removeFromCart = async (itemId) => {
        try {
            await api.delete(`/cart/items/${itemId}`);
            await fetchCartItems(cartId);
        } catch (err) {
            console.error("❌ removeFromCart error:", err);
        }
    };

    const clearCart = async () => {
        try {
            if (!cartId) return;
            await api.delete(`/cart/${cartId}/clear`);
            setCartItems([]);
            setCartCount(0);
        } catch (err) {
            console.error("❌ clearCart error:", err);
        }
    };

    const getCartTotal = () =>
        cartItems.reduce((sum, i) => sum + parseFloat(i.price || 0) * i.quantity, 0);

    // Initialize when user logs in
    useEffect(() => {
        if (user?.id) {
            initCart();
        } else {
            setCartId(null);
            setCartItems([]);
            setCartCount(0);
        }
    }, [user]);

    return (
        <CartContext.Provider
            value={{
                cartId,
                cartItems,
                cartCount,
                addToCart,
                updateQuantity,
                removeFromCart,
                clearCart,
                getCartTotal,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
