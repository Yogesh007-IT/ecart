import React, { useState, useEffect } from "react";
import api from "../../services/api";

export default function ProductForm({ product, onClose, onSaved = () => {} }) {
    const defaultForm = {
        name: "",
        slug: "",
        description: "",
        shortDescription: "",
        sku: "",
        price: "",
        comparePrice: "",
        costPrice: "",
        categoryId: "",
        brandId: "",
        stock: 0,
        lowStockThreshold: 10,
        weight: "",
        dimensions: { length: "", width: "", height: "" },
        isFeatured: false,
        isActive: true,
        metaTitle: "",
        metaDescription: "",
    };

    const safeProduct = product
        ? {
            ...defaultForm,
            ...Object.fromEntries(
                Object.entries(product).map(([k, v]) => [k, v ?? defaultForm[k]])
            ),
            dimensions: {
                ...defaultForm.dimensions,
                ...(product.dimensions || {}),
            },
        }
        : defaultForm;

    const [form, setForm] = useState(safeProduct);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewImages, setPreviewImages] = useState([]);
    const [primaryIndex, setPrimaryIndex] = useState(null);

    // Fetch categories & brands
    useEffect(() => {
        (async () => {
            try {
                const [catRes, brandRes] = await Promise.all([
                    api.get("/categories"),
                    api.get("/brands"),
                ]);
                setCategories(catRes.data || []);
                setBrands(brandRes.data || []);
            } catch (err) {
                console.error("❌ Error fetching categories/brands:", err);
            }
        })();
    }, []);

    // Load existing product images
    useEffect(() => {
        if (product && product.images) {
            const existingImages = product.images.map((img) => {
                const url = img.imageUrl.startsWith("http")
                    ? img.imageUrl
                    : `http://localhost:5002${img.imageUrl.replace(
                        "/uploads",
                        "/uploads/products"
                    )}`;
                return { url, isPrimary: img.isPrimary };
            });
            setPreviewImages(existingImages);
            const idx = existingImages.findIndex((img) => img.isPrimary);
            setPrimaryIndex(idx >= 0 ? idx : null);
        }
    }, [product]);

    // Cleanup object URLs
    useEffect(() => {
        return () => previewImages.forEach((img) => URL.revokeObjectURL(img.url));
    }, [previewImages]);

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleDimensionChange = (key, value) => {
        setForm((prev) => ({
            ...prev,
            dimensions: { ...prev.dimensions, [key]: value },
        }));
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setSelectedFiles(files);
        const newPreviews = files.map((file) => ({
            url: URL.createObjectURL(file),
            isPrimary: false,
        }));
        setPreviewImages((prev) => [...prev, ...newPreviews]);
    };

    // ⭐ Mark image as primary
    const markAsPrimary = (index) => {
        setPrimaryIndex(index);
        setPreviewImages((prev) =>
            prev.map((img, i) => ({ ...img, isPrimary: i === index }))
        );
    };

    // Delete image handler
    const deleteImage = async (i, img) => {
        try {
            if (img.url.startsWith("blob:")) {
                // local file
                setPreviewImages((prev) => prev.filter((_, index) => index !== i));
                setSelectedFiles((prev) => prev.filter((_, index) => index !== i));
            } else {
                const filename = img.url.split("/").pop();
                await api.delete(`/products/uploads/products/${filename}`);
                setPreviewImages((prev) => prev.filter((_, index) => index !== i));
            }
        } catch (err) {
            console.error("❌ Failed to delete image:", err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            ...form,
            price: Number(form.price) || 0,
            comparePrice: Number(form.comparePrice) || 0,
            costPrice: Number(form.costPrice) || 0,
            stock: Number(form.stock) || 0,
            lowStockThreshold: Number(form.lowStockThreshold) || 0,
            weight: Number(form.weight) || 0,
        };

        try {
            let response;
            if (product) {
                response = await api.put(`/products/${product.id}`, payload);
            } else {
                response = await api.post("/products", payload);
            }

            const savedProduct = response.data;

            // Upload images
            if (selectedFiles.length > 0) {
                const formData = new FormData();
                selectedFiles.forEach((file, i) => {
                    formData.append("images", file);
                    formData.append("isPrimary", i === primaryIndex);
                });

                await api.post(
                    `/products/${savedProduct.id}/upload-images`,
                    formData,
                    { headers: { "Content-Type": "multipart/form-data" } }
                );
            }

            // Update primary for existing image
            if (
                primaryIndex !== null &&
                previewImages[primaryIndex]?.url?.includes("/uploads/products/")
            ) {
                const filename = previewImages[primaryIndex].url.split("/").pop();
                await api.put(`/products/${savedProduct.id}/set-primary/${filename}`);
            }

            onSaved(savedProduct);
            onClose();
        } catch (err) {
            console.error("❌ Error saving product:", err);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/60 flex items-start justify-center z-[9999] overflow-y-auto p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-3xl p-6 relative mt-10 animate-fadeIn"
                onClick={(e) => e.stopPropagation()} // prevent backdrop click
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-3 right-4 text-gray-500 hover:text-gray-700 text-lg"
                >
                    ✕
                </button>

                <h2 className="text-xl font-semibold mb-4 border-b pb-2">
                    {product ? "Edit Product" : "Add Product"}
                </h2>

                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
                    {/* Basic Info */}
                    <input
                        type="text"
                        placeholder="Product Name"
                        value={form.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        className="border px-3 py-2 rounded col-span-2"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Slug"
                        value={form.slug}
                        onChange={(e) => handleChange("slug", e.target.value)}
                        className="border px-3 py-2 rounded col-span-2"
                        required
                    />
                    <input
                        type="text"
                        placeholder="SKU"
                        value={form.sku}
                        onChange={(e) => handleChange("sku", e.target.value)}
                        className="border px-3 py-2 rounded"
                    />
                    <input
                        type="number"
                        placeholder="Price"
                        value={form.price}
                        onChange={(e) => handleChange("price", e.target.value)}
                        className="border px-3 py-2 rounded"
                    />

                    {/* Category / Brand */}
                    <select
                        value={form.categoryId}
                        onChange={(e) => handleChange("categoryId", e.target.value)}
                        className="border px-3 py-2 rounded"
                    >
                        <option value="">Select Category</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                    <select
                        value={form.brandId}
                        onChange={(e) => handleChange("brandId", e.target.value)}
                        className="border px-3 py-2 rounded"
                    >
                        <option value="">Select Brand</option>
                        {brands.map((b) => (
                            <option key={b.id} value={b.id}>
                                {b.name}
                            </option>
                        ))}
                    </select>

                    {/* Stock */}
                    <input
                        type="number"
                        placeholder="Stock"
                        value={form.stock}
                        onChange={(e) => handleChange("stock", e.target.value)}
                        className="border px-3 py-2 rounded"
                    />
                    <input
                        type="number"
                        placeholder="Low Stock Threshold"
                        value={form.lowStockThreshold}
                        onChange={(e) => handleChange("lowStockThreshold", e.target.value)}
                        className="border px-3 py-2 rounded"
                    />

                    {/* Image Upload */}
                    <div className="col-span-2">
                        <label className="block font-medium mb-1">Product Images</label>
                        <input
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            className="border px-3 py-2 rounded w-full"
                        />

                        {previewImages.length > 0 && (
                            <div className="flex flex-wrap gap-3 mt-3">
                                {previewImages.map((img, i) => (
                                    <div key={i} className="relative group">
                                        <img
                                            src={img.url}
                                            alt="Preview"
                                            className={`w-20 h-20 object-cover rounded border shadow-sm ${
                                                i === primaryIndex ? "ring-2 ring-blue-500" : ""
                                            }`}
                                        />
                                        {/* Delete */}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                deleteImage(i, img);
                                            }}
                                            className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                                        >
                                            ✕
                                        </button>

                                        {/* Mark primary */}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                markAsPrimary(i);
                                            }}
                                            className={`absolute bottom-1 right-1 text-xs px-2 py-0.5 rounded ${
                                                i === primaryIndex
                                                    ? "bg-blue-600 text-white"
                                                    : "bg-gray-300 text-gray-800"
                                            }`}
                                        >
                                            ⭐
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Toggles */}
                    <div className="flex items-center gap-2 mt-2">
                        <input
                            type="checkbox"
                            checked={form.isFeatured}
                            onChange={(e) => handleChange("isFeatured", e.target.checked)}
                        />
                        <span>Featured</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                        <input
                            type="checkbox"
                            checked={form.isActive}
                            onChange={(e) => handleChange("isActive", e.target.checked)}
                        />
                        <span>Active</span>
                    </div>

                    {/* Description */}
                    <textarea
                        placeholder="Short Description"
                        value={form.shortDescription}
                        onChange={(e) => handleChange("shortDescription", e.target.value)}
                        rows="2"
                        className="border px-3 py-2 rounded col-span-2"
                    />
                    <textarea
                        placeholder="Full Description"
                        value={form.description}
                        onChange={(e) => handleChange("description", e.target.value)}
                        rows="3"
                        className="border px-3 py-2 rounded col-span-2"
                    />

                    {/* SEO */}
                    <input
                        type="text"
                        placeholder="Meta Title"
                        value={form.metaTitle}
                        onChange={(e) => handleChange("metaTitle", e.target.value)}
                        className="border px-3 py-2 rounded col-span-2"
                    />
                    <textarea
                        placeholder="Meta Description"
                        value={form.metaDescription}
                        onChange={(e) => handleChange("metaDescription", e.target.value)}
                        rows="2"
                        className="border px-3 py-2 rounded col-span-2"
                    />

                    {/* Buttons */}
                    <div className="col-span-2 flex justify-end gap-3 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border rounded hover:bg-gray-100"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
