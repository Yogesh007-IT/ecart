"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Heart } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "sonner";
import api from "../services/api";

const ProductCard = ({ product }) => {
    const [hasError, setHasError] = useState(false);
    const [loading, setLoading] = useState(false);
    const [defaultVariant, setDefaultVariant] = useState(null);

    const router = useRouter();
    const { addToCart } = useCart();
    const { toggleWishlist, isWishlisted } = useWishlist();

    // 🧩 Fetch first variant as default
    useEffect(() => {
        const fetchDefaultVariant = async () => {
            if (!product?.id) return;
            try {
                const res = await api.get(`/product-variants?productId=${product.id}`);
                if (!res.data?.length) return;

                const variant = res.data[0]; // default = first variant

                // Parse attributes
                let selectedAttributes = [];
                try {
                    selectedAttributes = Array.isArray(variant.selectedAttributes)
                        ? variant.selectedAttributes
                        : JSON.parse(variant.selectedAttributes || "[]");
                } catch {
                    selectedAttributes = [];
                }

                // Filter only Size and Material
                selectedAttributes = selectedAttributes.filter(attr =>
                    ["Size", "Material"].includes(attr.attribute)
                );

                // Fetch variant images
                const imgRes = await api.get(`/variant-images/${variant.id}`);
                const images = imgRes.data.map(img => ({
                    ...img,
                    imageUrl: img.imageUrl.startsWith("http")
                        ? img.imageUrl
                        : `${window.location.origin.replace(/:\d+$/, ":5002")}${img.imageUrl}`,
                }));

                const primaryImage = images.find(img => img.isPrimary) || images[0];

                setDefaultVariant({
                    ...variant,
                    selectedAttributes,
                    images,
                    primaryImage,
                });
            } catch (err) {
                console.error("❌ Error fetching default variant:", err);
            }
        };

        fetchDefaultVariant();
    }, [product]);

    // 🔹 Add to cart
    const handleAddToCart = () => {
        if (!product || !defaultVariant) {
            toast.error("No variant available to add to cart.");
            return;
        }

        setLoading(true);

        addToCart({
            productId: product.id,
            variantId: defaultVariant.id,
            name: product.name,
            variantName: defaultVariant.name,
            price: Number(defaultVariant.price),
            quantity: 1,
            image:
                defaultVariant.primaryImage?.imageUrl ||
                defaultVariant.images?.[0]?.imageUrl ||
                "/no-image.png",
            selectedAttributes: defaultVariant.selectedAttributes, // already filtered
            variantData: defaultVariant, // full variant object
        });

        toast.success(`${product.name} (${defaultVariant.name}) added to cart!`);
        setLoading(false);

    };


    // 🔹 Wishlist
    const handleToggleWishlist = e => {
        e.stopPropagation();
        toggleWishlist(product);
    };

    const wishlisted = isWishlisted(product.id);

    // 🔹 Image
    const imageUrl = useMemo(() => {
        if (defaultVariant?.primaryImage?.imageUrl) return defaultVariant.primaryImage.imageUrl;
        if (product.images?.length) {
            const img = product.images.find(i => i.isPrimary)?.imageUrl || product.images[0].imageUrl;
            return img.startsWith("http")
                ? img
                : `${window.location.origin.replace(/:\d+$/, ":5002")}${img}`;
        }
        return "/no-image.png";
    }, [defaultVariant, product]);

    // 🔹 Navigate
    const handleNavigate = () => {
        router.push(`/product/${product.id}`);
    };

    return (
        <div
            onClick={handleNavigate}
            className="group bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col relative h-full cursor-pointer"
        >
            {/* Wishlist */}
            <button
                onClick={handleToggleWishlist}
                className={`absolute top-3 right-3 z-10 p-2 rounded-full shadow-md transition ${
                    wishlisted
                        ? "bg-[hsl(36,71%,61%)] text-white"
                        : "bg-white/90 text-gray-600 hover:text-[hsl(36,71%,61%)]"
                }`}
                aria-label="Toggle wishlist"
            >
                <Heart className="w-5 h-5" fill={wishlisted ? "currentColor" : "none"} />
            </button>

            {/* Image */}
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

            {/* Details */}
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-semibold text-base mb-1 line-clamp-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2 flex-grow">
                    {product.shortDescription || product.description}
                </p>

                {/* Only show Size & Material */}
                {defaultVariant?.selectedAttributes?.length > 0 && (
                    <p className="text-xs text-gray-600 mb-2">
                        {defaultVariant.selectedAttributes.map(a => `${a.attribute}: ${a.value}`).join(", ")}
                    </p>
                )}

                <div className="flex items-center justify-between mt-auto pt-2">
          <span className="text-lg font-bold text-primary">
            ₹{defaultVariant ? Number(defaultVariant.price).toFixed(2) : Number(product.price).toFixed(2)}
          </span>

                    <Button onClick={handleAddToCart} size="sm" className="gap-2" disabled={loading}>
                        <ShoppingCart className="h-4 w-4" />
                        {loading ? "Adding..." : "Add"}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
