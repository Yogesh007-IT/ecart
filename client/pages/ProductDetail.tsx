"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import api from "../services/api";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, ChevronDown, ChevronUp } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Image from "next/image";
import ProductCard from "../components/ProductCard";
import VariantDisplay from "../components/VariantDisplay";

export default function ProductDetail() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [brand, setBrand] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(null);
    const [canScrollUp, setCanScrollUp] = useState(false);
    const [canScrollDown, setCanScrollDown] = useState(false);
    const [reviews, setReviews] = useState([]);

    // Variant states
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [selectedAttributes, setSelectedAttributes] = useState([]);
    const thumbsRef = useRef(null);

    const { addToCart } = useCart();
    const { toggleWishlist, isWishlisted } = useWishlist();

    const getImageUrl = (url) => {
        if (!url || typeof url !== "string" || url.trim() === "") return "/no-image.png";
        return url.startsWith("http")
            ? url
            : `http://localhost:5002${url.startsWith("/") ? url : `/${url}`}`;
    };

    // Derived review stats from fetched reviews
    const reviewCount = reviews.length;
    const averageRating =
        reviewCount > 0
            ? (reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviewCount).toFixed(1)
            : 0;


    // Fetch product
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await api.get(`/products/${id}`);
                setProduct(res.data);

                if (res.data.images?.length > 0) {
                    const primary =
                        res.data.images.find(img => img.isPrimary)?.imageUrl ||
                        res.data.images[0].imageUrl;
                    setSelectedImage(primary);
                }
            } catch {
                toast.error("Failed to load product details");
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchProduct();
    }, [id]);

    // Fetch brand
    useEffect(() => {
        const fetchBrand = async () => {
            if (!product?.brandId) return;
            try {
                const res = await api.get(`/brands`);
                const found = res.data.find(b => b.id === product.brandId);
                setBrand(found || null);
            } catch (err) {
                console.error("Error fetching brand:", err);
            }
        };
        fetchBrand();
    }, [product?.brandId]);

    // Fetch related products
    useEffect(() => {
        if (!product?.categoryId) return;
        const fetchRelated = async () => {
            try {
                const res = await api.get(`/products`);
                const filtered = res.data.filter(
                    p => p.categoryId === product.categoryId && p.id !== product.id
                );
                setRelatedProducts(filtered);
            } catch (err) {
                console.error("Error fetching related:", err);
            }
        };
        fetchRelated();
    }, [product?.categoryId, product?.id]);

    // Fetch reviews
    useEffect(() => {
        const fetchReviews = async () => {
            if (!id) return;
            try {
                const res = await api.get(`/reviews?productId=${id}`);
                setReviews(res.data);
            } catch (err) {
                console.error("Error fetching reviews:", err);
            }
        };
        fetchReviews();
    }, [id]);

    const wishlisted = product ? isWishlisted(product.id) : false;

    // Scroll handling
    useEffect(() => {
        const el = thumbsRef.current;
        if (!el) return;

        const updateScrollButtons = () => {
            setCanScrollUp(el.scrollTop > 0);
            setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 5);
        };

        updateScrollButtons();
        el.addEventListener("scroll", updateScrollButtons);
        const observer = new ResizeObserver(updateScrollButtons);
        observer.observe(el);

        return () => {
            el.removeEventListener("scroll", updateScrollButtons);
            observer.disconnect();
        };
    }, [product?.images]);

    const scrollThumbnails = (direction) => {
        if (thumbsRef.current) {
            thumbsRef.current.scrollBy({
                top: direction === "up" ? -100 : 100,
                behavior: "smooth",
            });
        }
    };

    // Add to cart handler
    const handleAddToCart = () => {
        if (!product || !selectedVariant) {
            toast.error("Please select a variant before adding to cart.");
            return;
        }

        addToCart({
            productId: product.id,
            quantity: 1,
            price: Number(selectedVariant.price),
            variantData: selectedVariant,
            name: product.name,
        });
    };

    if (loading)
        return <p className="text-center mt-10 text-muted-foreground">Loading...</p>;
    if (!product)
        return <p className="text-center mt-10 text-muted-foreground">Product not found.</p>;

    return (
        <>
            <Navbar />
            <div className="w-full py-10 bg-background">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 px-4 sm:px-6 lg:px-8">
                    {/* Image Section */}
                    <div className="flex gap-4 relative">
                        <div className="relative flex flex-col items-center">
                            {canScrollUp && (
                                <button
                                    onClick={() => scrollThumbnails("up")}
                                    className="absolute -top-6 bg-white border shadow-md rounded-full p-1 hover:bg-gray-50 transition"
                                >
                                    <ChevronUp className="w-5 h-5 text-gray-700" />
                                </button>
                            )}

                            <div
                                ref={thumbsRef}
                                className="flex flex-col gap-3 w-20 max-h-[400px] overflow-y-auto overflow-x-hidden scrollbar-hide"
                            >
                                {product?.images?.length > 0 ? (
                                    product.images.map((img, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setSelectedImage(img.imageUrl)}
                                            className={`relative w-20 h-20 rounded-md border overflow-hidden flex-shrink-0 ${
                                                selectedImage === img.imageUrl
                                                    ? "ring-2 ring-primary"
                                                    : "hover:ring-2 hover:ring-muted"
                                            }`}
                                        >
                                            <Image
                                                src={getImageUrl(img.imageUrl)}
                                                alt={img.altText || product.name}
                                                fill
                                                className="object-cover"
                                                unoptimized
                                            />
                                        </button>
                                    ))
                                ) : (
                                    <Image
                                        src="/no-image.png"
                                        alt="No image"
                                        width={80}
                                        height={80}
                                        className="rounded-md border"
                                    />
                                )}
                            </div>

                            {canScrollDown && (
                                <button
                                    onClick={() => scrollThumbnails("down")}
                                    className="absolute -bottom-6 bg-white border shadow-md rounded-full p-1 hover:bg-gray-50 transition"
                                >
                                    <ChevronDown className="w-5 h-5 text-gray-700" />
                                </button>
                            )}
                        </div>

                        {/* Main Image */}
                        <div className="relative flex-1 aspect-square max-h-[400px] flex items-center justify-center bg-white rounded-lg overflow-hidden">
                            <Image
                                src={selectedImage ? getImageUrl(selectedImage) : "/no-image.png"}
                                alt={product.name}
                                fill
                                className="object-contain p-4"
                                unoptimized
                            />
                            <button
                                onClick={() => toggleWishlist(product)}
                                className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition ${
                                    wishlisted
                                        ? "bg-[hsl(36,71%,61%)] text-white"
                                        : "bg-white/90 text-gray-700 hover:text-[hsl(36,71%,61%)]"
                                }`}
                            >
                                <Heart
                                    className="w-5 h-5"
                                    fill={wishlisted ? "currentColor" : "none"}
                                />
                            </button>
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="flex flex-col justify-between space-y-4">
                        <div>
                            <h1 className="text-2xl font-semibold mb-1">{product.name}</h1>
                            <p className="text-sm text-muted-foreground mb-3">
                                {product.shortDescription || "No short description available."}
                            </p>

                            <div className="flex items-center gap-2 mb-3">
                                <span className="text-xl font-bold text-primary">
                                    ₹{Number(product.price).toFixed(2)}
                                </span>
                                {product.comparePrice > 0 && (
                                    <span className="text-sm line-through text-muted-foreground">
                                        ₹{Number(product.comparePrice).toFixed(2)}
                                    </span>
                                )}
                            </div>

                            {/*<p className="text-xs mb-1">*/}
                            {/*    <strong>Stock:</strong>{" "}*/}
                            {/*    {product.stock > 0 ? product.stock : "Out of stock"}*/}
                            {/*</p>*/}
                            <p className="text-xs mb-1">
                                <strong>Brand:</strong>{" "}
                                {brand?.name || `Brand #${product.brandId}`}
                            </p>

                            {reviewCount > 0 ? (
                                <p className="text-xs mb-2">
                                    <strong>Rating:</strong> ⭐ {averageRating} ({reviewCount} review{reviewCount > 1 ? "s" : ""})
                                </p>
                            ) : (
                                <p className="text-xs mb-2 text-gray-500">No reviews yet</p>
                            )}

                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {product.description}
                            </p>

                            {/* Variant Display */}
                            {product && (
                                <VariantDisplay
                                    productId={product.id}
                                    onVariantChange={(variant) => {
                                        if (!variant) return;

                                        // Update main image
                                        if (variant.allImages?.length > 0) {
                                            const primary =
                                                variant.allImages.find(img => img.isPrimary)?.imageUrl ||
                                                variant.allImages[0].imageUrl;
                                            setSelectedImage(primary);
                                        }

                                        // Update selected variant and attributes
                                        setSelectedVariant(variant);
                                        setSelectedAttributes(variant.selectedAttributes || []);

                                        // Update product price and images safely
                                        setProduct(prev => ({
                                            ...prev,
                                            price: variant.price || prev.price,
                                            images: variant.allImages?.map(img => ({ imageUrl: img.imageUrl })) || prev.images,
                                        }));
                                    }}
                                />
                            )}
                        </div>

                        {/* Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 mt-4">
                            <Button
                                onClick={handleAddToCart}
                                disabled={product.stock <= 0}
                                className="gap-2 w-full sm:w-auto text-sm py-2"
                            >
                                <ShoppingCart className="h-4 w-4" />
                                {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                            </Button>

                            <Button
                                onClick={() => toggleWishlist(product)}
                                // variant="outline"
                                className="gap-2 w-full sm:w-auto text-sm py-2"
                            >
                                <Heart
                                    className={`h-4 w-4 ${
                                        wishlisted ? "text-muted-foreground" : "text-white"
                                    }`}
                                />
                                {wishlisted ? "Wishlisted" : "Add to Wishlist"}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Reviews */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h2 className="text-lg font-semibold mb-4">Customer Reviews</h2>
                {reviews.length > 0 ? (
                    <div className="space-y-4">
                        {reviews.map(r => (
                            <div key={r.id} className="border rounded-lg p-4 bg-white shadow-sm">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="font-medium">⭐ {r.rating}/5</p>
                                    {r.isVerifiedPurchase && (
                                        <span className="text-xs text-green-600">
                                            Verified Purchase
                                        </span>
                                    )}
                                </div>
                                {r.title && <p className="text-sm font-semibold mb-1">{r.title}</p>}
                                {r.comment && <p className="text-sm text-muted-foreground mb-2">{r.comment}</p>}
                                {r.images?.length > 0 && (
                                    <div className="flex gap-2 mt-2 mb-3">
                                        {r.images.map((img, i) => (
                                            <Image
                                                key={i}
                                                src={typeof img === "string" ? img : getImageUrl(img.imageUrl)}
                                                alt="Review image"
                                                width={80}
                                                height={80}
                                                className="rounded-md border object-cover"
                                                unoptimized
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">No reviews yet</p>
                )}
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
                <div className="w-full py-10 px-4 sm:px-6 lg:px-8">
                    <h2 className="text-lg font-semibold mb-4">Related Products</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {relatedProducts.map(p => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </div>
            )}

            <Footer />
        </>
    );
}
