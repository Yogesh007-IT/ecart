"use client";

import { useEffect, useState, useMemo } from "react";
import api from "@/services/api";
import Navbar from "../components/Navbar";
import HeroCarousel from "../components/HeroCarousel";
import ProductGrid from "../components/ProductGrid";
import FeaturedCategories from "../components/FeaturedCategories";
import FeaturedProducts from "../components/FeaturedProducts";
import Footer from "../components/Footer";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

const Index = () => {
    const { cartCount, addToCart } = useCart();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    // Fetch products
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await api.get("/products");
                setProducts(res.data);
            } catch (error) {
                console.error("Failed to fetch products:", error);
                toast.error("Unable to load products.");
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    // Add to cart
    const handleAddToCart = (product) => {
        addToCart(product);
        toast.success(`${product.name} added to cart!`, {
            description: `Price: ₹${product.price}`,
        });
    };

    // Filtering only by search query
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesSearch =
                product.name?.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesSearch;
        });
    }, [products, searchQuery]);

    if (loading)
        return (
            <div className="flex items-center justify-center min-h-screen text-muted-foreground">
                Loading products...
            </div>
        );

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Navbar cartCount={cartCount} onSearchChange={setSearchQuery} />

            <main className="flex-1">
                <div className="mx-auto px-4 py-6">
                    <div className="mt-12">
                        <FeaturedCategories />
                    </div>

                    <HeroCarousel />

                    <div className="mt-12">
                        <FeaturedProducts
                            products={products.slice(0, 4)}
                            onAddToCart={handleAddToCart}
                        />
                    </div>

                    {/* Product Grid without filters */}
                    <div className="mt-12">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-2xl font-bold">
                                All Products
                                <span className="text-muted-foreground text-base font-normal ml-2">
                                    ({filteredProducts.length} items)
                                </span>
                            </h2>
                        </div>

                        {filteredProducts.length > 0 ? (
                            <ProductGrid
                                products={filteredProducts}
                                onAddToCart={handleAddToCart}
                            />
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No products found matching your search.
                            </p>
                        )}
                    </div>

                    {/* Muted background video */}
                    <div className="mt-16 relative rounded-2xl overflow-hidden shadow-lg">
                        <video
                            className="w-full h-[400px] object-cover"
                            src="/assets/vecteezy_row-of-shirts-in-a-store-in-istanbul_29214036.mp4"
                            autoPlay
                            loop
                            muted
                            playsInline
                        />
                        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center text-white px-4">
                            <h2 className="text-3xl md:text-5xl font-bold mb-3 animate-fade-in">
                                Elevate Your Shopping Experience
                            </h2>
                            <p className="text-lg md:text-xl text-white/80 max-w-2xl animate-fade-in">
                                Discover premium collections, crafted for those who value style and quality.
                            </p>
                            <button className="mt-6 px-8 py-3 bg-primary hover:bg-primary-dark text-primary-foreground rounded-lg font-semibold transition-all hover:scale-105">
                                Explore Now
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Index;