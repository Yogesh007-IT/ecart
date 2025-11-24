"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import api from "../../../services/api";
import Image from "next/image";
import Link from "next/link";
import { Button } from "../../../components/ui/button";
import { ShoppingCart, Heart, Filter } from "lucide-react";
import { useCart } from "../../../contexts/CartContext";
import { useWishlist } from "../../../contexts/WishlistContext";
import { toast } from "sonner";
import FilterSidebar from "../../../components/FilterSidebar";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

export default function CategoryPage() {
    const { slug } = useParams();
    const [category, setCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);
    const { addToCart } = useCart();
    const { toggleWishlist, isWishlisted } = useWishlist();

    // Filter states - removed TypeScript syntax
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [priceRange, setPriceRange] = useState([0, 5000]);
    const [selectedRatings, setSelectedRatings] = useState([]);
    const [categories, setCategories] = useState([]);
    const [ratings, setRatings] = useState([5, 4, 3, 2, 1]);
    const [maxPrice, setMaxPrice] = useState(5000);

    useEffect(() => {
        const fetchCategory = async () => {
            try {
                const res = await api.get("/categories");
                const allCategories = res.data || [];
                const found = allCategories.find((c) => c.slug === slug);
                setCategory(found || null);

                // Extract filter data from products
                if (found?.products) {
                    const products = found.products;

                    // Extract unique categories
                    const uniqueCategories = Array.from(
                        new Set(products.map((p) => p.category || "Uncategorized"))
                    );
                    setCategories(uniqueCategories);

                    // Extract max price
                    const prices = products.map((p) => Number(p.price));
                    const max = Math.max(...prices, 5000);
                    setMaxPrice(max);
                    setPriceRange([0, max]);

                    // Extract unique ratings
                    const uniqueRatings = Array.from(
                        new Set(products.map((p) => Math.floor(Number(p.rating) || 0)))
                    ).sort((a, b) => b - a);
                    setRatings(uniqueRatings.length ? uniqueRatings : [5, 4, 3, 2, 1]);
                }
            } catch (err) {
                console.error("❌ Error fetching category:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCategory();
    }, [slug]);

    const products = Array.isArray(category?.products)
        ? category.products.filter((p) => p && p.id)
        : [];

    // Filter products
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const price = Number(product.price);
            const matchesCategory =
                selectedCategories.length === 0 ||
                selectedCategories.includes(product.category || "Uncategorized");
            const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
            const matchesRating =
                selectedRatings.length === 0 ||
                selectedRatings.some((r) => Number(product.rating) >= r);

            return matchesCategory && matchesPrice && matchesRating;
        });
    }, [products, selectedCategories, priceRange, selectedRatings]);

    if (loading)
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Navbar />
                <div className="flex items-center justify-center flex-1 text-muted-foreground">
                    Loading...
                </div>
                <Footer />
            </div>
        );

    if (!category)
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Navbar />
                <div className="flex items-center justify-center flex-1 text-muted-foreground">
                    Category not found.
                </div>
                <Footer />
            </div>
        );

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Navbar />

            <main className="flex-1">
                <div className="mx-auto px-4 py-6">
                    {/* 🏷️ Category Header */}
                    <div className="mb-10 text-center">
                        <h1 className="text-4xl font-bold mb-2">{category.name}</h1>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            {category.description}
                        </p>
                    </div>

                    {/* Filters + Product Grid */}
                    <div className="flex flex-col md:flex-row gap-6 relative">
                        {/* Mobile filter button */}
                        <div className="flex justify-between items-center md:hidden mb-4">
                            <h2 className="text-xl font-bold">
                                Products
                                <span className="text-muted-foreground text-sm font-normal ml-2">
                                    ({filteredProducts.length} items)
                                </span>
                            </h2>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowFilters(!showFilters)}
                                className="flex items-center gap-2"
                            >
                                <Filter className="h-4 w-4" />
                                {showFilters ? "Hide Filters" : "Show Filters"}
                            </Button>
                        </div>

                        {/* Sidebar */}
                        <div
                            className={`w-full md:w-1/4 transition-all duration-300 ${
                                showFilters ? "block" : "hidden md:block"
                            }`}
                        >
                            <FilterSidebar
                                categories={categories}
                                selectedCategories={selectedCategories}
                                onCategoryChange={(category) =>
                                    setSelectedCategories((prev) =>
                                        prev.includes(category)
                                            ? prev.filter((c) => c !== category)
                                            : [...prev, category]
                                    )
                                }
                                priceRange={priceRange}
                                onPriceRangeChange={setPriceRange}
                                maxPrice={maxPrice}
                                ratings={ratings}
                                selectedRatings={selectedRatings}
                                onRatingChange={(rating) =>
                                    setSelectedRatings((prev) =>
                                        prev.includes(rating)
                                            ? prev.filter((r) => r !== rating)
                                            : [...prev, rating]
                                    )
                                }
                            />
                        </div>

                        {/* Product Grid */}
                        <div className="flex-1">
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-2xl font-bold">
                                    Products
                                    <span className="text-muted-foreground text-base font-normal ml-2">
                                        ({filteredProducts.length} items)
                                    </span>
                                </h2>
                            </div>

                            {filteredProducts.length === 0 ? (
                                <p className="text-center text-muted-foreground py-8">
                                    No products found in this category.
                                </p>
                            ) : (
                                <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 w-full">
                                    {filteredProducts.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            addToCart={addToCart}
                                            toggleWishlist={toggleWishlist}
                                            isWishlisted={isWishlisted}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

/* 🧱 Product Card Component */
function ProductCard({ product, addToCart, toggleWishlist, isWishlisted }) {
    if (!product) return null;

    const [hasError, setHasError] = useState(false);
    const [loading, setLoading] = useState(false);

    // ✅ Use dynamic API base URL for images
    const apiBase = api.defaults.baseURL?.replace("/api", "") || "http://localhost:5002";

    const primaryImage = useMemo(() => {
        if (!product?.images?.length) return null;
        const found = product.images.find((img) => img.isPrimary)?.imageUrl;
        return found || product.images[0].imageUrl;
    }, [product]);

    const imageUrl = hasError
        ? "/placeholder.jpg"
        : primaryImage?.startsWith("http")
            ? primaryImage
            : primaryImage
                ? `${apiBase}${primaryImage}`
                : "/no-image.png";

    const wishlisted = isWishlisted(product.id);

    const handleAddToCart = (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            addToCart(product);
            toast.success(`${product.name} added to cart!`);
        } catch {
            toast.error("Failed to add to cart");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleWishlist = (e) => {
        e.preventDefault();
        toggleWishlist(product);
    };

    return (
        <div className="group bg-card border border-border rounded-xl sm:rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative flex flex-col h-full">
            {/* ❤️ Wishlist Button */}
            <button
                onClick={handleToggleWishlist}
                className={`absolute top-2 right-2 sm:top-3 sm:right-3 z-10 p-1.5 sm:p-2 rounded-full shadow-md transition p-2 ${
                    wishlisted
                        ? "bg-red-500 text-white"
                        : "bg-white/90 text-gray-600 hover:text-red-500"
                }`}
                aria-label="Toggle wishlist"
            >
                <Heart className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5" fill={wishlisted ? "currentColor" : "none"} />
            </button>

            {/* 🔗 Clickable Link wraps content */}
            <Link href={`/product/${product.id}`} className="flex-1 flex flex-col">
                {/* 🖼️ Image */}
                <div className="relative aspect-square overflow-hidden bg-muted">
                    <Image
                        src={imageUrl}
                        alt={product.name || "Product image"}
                        width={400}
                        height={400}
                        unoptimized
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                        onError={() => setHasError(true)}
                    />
                </div>

                {/* 🧾 Details */}
                <div className="p-2 sm:p-3 md:p-4 flex flex-col flex-grow">
                    <h3 className="font-semibold text-xs sm:text-sm md:text-base mb-1 line-clamp-2 sm:line-clamp-1">
                        {product.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3 line-clamp-2 flex-grow">
                        {product.shortDescription || product.description}
                    </p>

                    <div className="flex items-center justify-between mt-auto pt-1 sm:pt-2">
                        <span className="text-sm sm:text-base md:text-lg font-bold text-primary">
                            ₹{Number(product.price).toFixed(2)}
                        </span>
                        <Button
                            onClick={handleAddToCart}
                            size="sm"
                            className="gap-1 sm:gap-2 text-xs sm:text-sm"
                            disabled={loading}
                        >
                            <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span className="hidden xs:inline">
                                {loading ? "Adding..." : "Add"}
                            </span>
                            <span className="xs:hidden">
                                {loading ? "..." : "+"}
                            </span>
                        </Button>
                    </div>
                </div>
            </Link>
        </div>
    );
}