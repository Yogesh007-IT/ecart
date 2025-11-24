"use client";

import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "@/contexts/CartContext";
import ProductCard from "../components/ProductCard";
import api from "@/services/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext"; // ✅ import useAuth
import { useRouter } from "next/navigation"; // ✅ for redirect

const Wishlist = () => {
    const { cartCount, addToCart } = useCart();
    const { user, loading } = useAuth(); // ✅ get user & loading
    const router = useRouter();

    const [wishlistItems, setWishlistItems] = useState([]);

    // ✅ Fetch wishlist for the logged-in user
    const fetchWishlist = async (userId) => {
        try {
            const { data } = await api.get(`/wishlist/${userId}`);
            const items = data.map((item, index) => ({
                ...item,
                wishlistId: item.wishlistId || `wishlist-${index}`,
            }));
            setWishlistItems(items);
        } catch (error) {
            console.error("❌ Failed to fetch wishlist:", error);
            toast.error("Failed to load wishlist.");
        }
    };

    useEffect(() => {
        // Wait until auth finishes loading
        if (loading) return;

        // If not logged in, redirect to login page
        if (!user) {
            router.push("/login");
            return;
        }

        // Otherwise, fetch wishlist
        fetchWishlist(user.id);
    }, [user, loading]);

    // ✅ Add to cart
    const handleAddToCart = (product) => {
        addToCart(product);
        toast.success(`${product.name} added to cart!`);
    };

    // ✅ Toggle wishlist (add/remove)
    const handleToggleWishlist = async (product) => {
        if (!user) {
            toast.error("Please log in to manage your wishlist.");
            return;
        }

        try {
            const isWishlisted = wishlistItems.some((item) => item.id === product.id);

            if (isWishlisted) {
                await api.delete(`/wishlist`, {
                    data: { userId: user.id, productId: product.id },
                });
                setWishlistItems((prev) => prev.filter((item) => item.id !== product.id));
                toast.success("Removed from wishlist.");
            } else {
                await api.post(`/wishlist`, { userId: user.id, productId: product.id });
                setWishlistItems((prev) => [...prev, { ...product, id: product.id }]);
                toast.success(`${product.name} added to wishlist!`);
            }
        } catch (error) {
            console.error("❌ Wishlist update failed:", error);
            toast.error(error.response?.data?.message || "Failed to update wishlist");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-muted-foreground">
                Loading your wishlist...
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Navbar cartCount={cartCount} onSearchChange={() => {}} />

            <main className="flex-1">
                <div className="mx-auto px-4 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                            My Wishlist
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            {wishlistItems.length} items saved
                        </p>
                    </div>

                    {/* Wishlist Grid */}
                    {wishlistItems.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {wishlistItems.map((product, index) => (
                                <div
                                    key={product.wishlistId || product.id || `temp-${index}`}
                                    className="relative"
                                >
                                    <ProductCard
                                        product={product}
                                        onAddToCart={handleAddToCart}
                                        onToggleWishlist={handleToggleWishlist}
                                        isWishlisted={wishlistItems.some(
                                            (item) => item.id === product.id
                                        )}
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <p className="text-muted-foreground text-lg">
                                Your wishlist is empty
                            </p>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Wishlist;
