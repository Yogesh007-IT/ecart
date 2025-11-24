"use client";

import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import { toast } from "sonner";

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
    const { user } = useAuth();
    const [wishlist, setWishlist] = useState([]);

    // ✅ Fetch wishlist when user changes
    const fetchWishlist = async () => {
        if (!user?.id) return;
        try {
            const { data } = await api.get(`/wishlist/${user.id}`);
            setWishlist(data || []);
        } catch (err) {
            console.error("❌ Failed to load wishlist:", err);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, [user]);

    // ✅ Toggle wishlist
    const toggleWishlist = async (product) => {
        if (!user?.id) {
            toast.error("Please log in to use wishlist");
            return;
        }

        const isWishlisted = wishlist.some((item) => item.id === product.id);
        try {
            if (isWishlisted) {
                await api.delete(`/wishlist`, { data: { userId: user.id, productId: product.id } });
                setWishlist((prev) => prev.filter((item) => item.id !== product.id));
                toast.success("Removed from wishlist.");
            } else {
                await api.post(`/wishlist`, { userId: user.id, productId: product.id });
                setWishlist((prev) => [...prev, product]);
                toast.success(`${product.name} added to wishlist!`);
            }
        } catch (err) {
            console.error("❌ Wishlist update failed:", err);
            toast.error("Failed to update wishlist");
        }
    };

    return (
        <WishlistContext.Provider
            value={{
                wishlist,
                toggleWishlist,
                isWishlisted: (id) => wishlist.some((item) => item.id === id),
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
};

export const useWishlist = () => useContext(WishlistContext);
