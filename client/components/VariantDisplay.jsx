"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import Image from "next/image";

export default function VariantDisplay({ productId, onVariantChange }) {
    const [variants, setVariants] = useState([]);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [selectedAttributes, setSelectedAttributes] = useState([]);

    const getImageUrl = (url) => {
        if (!url || typeof url !== "string" || url.trim() === "") return "/no-image.png";
        return url.startsWith("http")
            ? url
            : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5002"}${url.startsWith("/") ? url : `/${url}`}`;
    };

    // ✅ Fetch variants
    useEffect(() => {
        const fetchVariants = async () => {
            try {
                const res = await api.get(`/product-variants?productId=${productId}`);
                const variantsWithImages = await Promise.all(
                    res.data.map(async (variant) => {
                        const imgRes = await api.get(`/variant-images/${variant.id}`);
                        const images = imgRes.data.map((img) => ({
                            ...img,
                            imageUrl: getImageUrl(img.imageUrl),
                        }));
                        const primaryImage = images.find((img) => img.isPrimary) || images[0];
                        const selectedAttrs = Array.isArray(variant.selectedAttributes)
                            ? variant.selectedAttributes
                            : JSON.parse(variant.selectedAttributes || "[]");

                        return {
                            ...variant,
                            primaryImage,
                            allImages: images,
                            selectedAttributes: selectedAttrs,
                        };
                    })
                );
                setVariants(variantsWithImages);

                // ✅ Automatically select the first variant and first attributes
                if (variantsWithImages.length > 0) {
                    const firstVariant = variantsWithImages[0];
                    const grouped = groupAttributes(firstVariant.selectedAttributes);
                    const defaultSelected = Object.values(grouped).map((arr) => arr[0]);

                    setSelectedVariant(firstVariant);
                    setSelectedAttributes(defaultSelected);

                    onVariantChange?.({
                        ...firstVariant,
                        allImages: firstVariant.allImages,
                        selectedAttributes: defaultSelected,
                    });
                }
            } catch (err) {
                console.error("❌ Error fetching variants:", err);
            }
        };

        if (productId) fetchVariants();
    }, [productId]);

    // ✅ Group attributes (helper)
    const groupAttributes = (attrs = []) => {
        const grouped = {};
        attrs.forEach((attr) => {
            if (!grouped[attr.attributeId]) grouped[attr.attributeId] = [];
            grouped[attr.attributeId].push(attr);
        });
        return grouped;
    };

    // ✅ Handle variant selection
    const handleVariantSelect = (variant) => {
        setSelectedVariant(variant);

        // Auto-select first value of each attribute for that variant
        const grouped = groupAttributes(variant.selectedAttributes);
        const defaultSelected = Object.values(grouped).map((arr) => arr[0]);

        setSelectedAttributes(defaultSelected);

        onVariantChange?.({
            ...variant,
            allImages: variant.allImages,
            selectedAttributes: defaultSelected,
        });
    };

    // ✅ Handle attribute selection
    const handleAttributeSelect = (attributeId, attr) => {
        setSelectedAttributes((prev) => {
            const filtered = prev.filter((a) => a.attributeId !== attributeId);
            const updated = [...filtered, attr];

            onVariantChange?.({
                ...selectedVariant,
                selectedAttributes: updated,
            });

            return updated;
        });
    };

    if (variants.length === 0)
        return <p className="text-sm text-gray-500">No variants found</p>;

    // Group attributes for selected variant
    const groupedAttributes = groupAttributes(selectedVariant?.selectedAttributes || []);

    return (
        <div className="mt-6 space-y-4">
            <span className="font-medium">Available Variants</span>

            {/* 🖼️ Variant Thumbnails */}
            <div className="flex flex-row gap-4 overflow-x-auto">
                {variants.map((variant) => (
                    <div key={variant.id} className="flex flex-col items-center gap-2 flex-shrink-0">
                        <button
                            onClick={() => handleVariantSelect(variant)}
                            className={`relative w-16 h-16 rounded-md border overflow-hidden transition-all ${
                                selectedVariant?.id === variant.id
                                    ? "ring-2 ring-primary"
                                    : "hover:ring-2 hover:ring-gray-300"
                            }`}
                        >
                            <Image
                                src={variant.primaryImage?.imageUrl || "/no-image.png"}
                                alt={variant.name}
                                fill
                                className="object-cover"
                                unoptimized
                            />
                        </button>
                        <span className="text-xs text-gray-700 font-medium text-center">
                            {variant.name}
                        </span>
                        <span className="text-xs text-primary font-semibold">
                            ₹{Number(variant.price).toFixed(2)}
                        </span>
                    </div>
                ))}
            </div>

            {/* 🎨 Attribute Selectors */}
            {selectedVariant &&
                Object.entries(groupedAttributes).map(([attributeId, attrs]) => (
                    <div key={attributeId} className="flex flex-wrap gap-3 mt-4">
                        <span className="text-sm font-medium w-full">
                            {attrs[0]?.attribute || `Attribute ${attributeId}`}
                        </span>
                        {attrs.map((attr) => (
                            <button
                                key={attr.valueId}
                                onClick={() => handleAttributeSelect(Number(attributeId), attr)}
                                className={`text-sm px-3 py-1 border rounded transition ${
                                    selectedAttributes.some((a) => a.valueId === attr.valueId)
                                        ? "bg-primary text-white border-primary"
                                        : "bg-gray-50 hover:bg-gray-100"
                                }`}
                            >
                                {attr.value}
                            </button>
                        ))}
                    </div>
                ))}
        </div>
    );
}
