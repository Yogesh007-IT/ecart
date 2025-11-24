"use client";
import React, { useState, useEffect } from "react";
import api from "../services/api.js";
import { Trash2, Plus, UploadCloud, X, Star } from "lucide-react";

const VariantManager = () => {
    const [variants, setVariants] = useState([]);
    const [products, setProducts] = useState([]);
    const [attributes, setAttributes] = useState([]);
    const [formVisible, setFormVisible] = useState(false);
    const [form, setForm] = useState({
        productId: "",
        name: "",
        price: "",
        stock: "",
        selectedAttributes: [],
        isActive: true,
    });
    const [existingImages, setExistingImages] = useState([]); // already uploaded
    const [newImages, setNewImages] = useState([]); // new files to upload
    const [primaryIndex, setPrimaryIndex] = useState(null);
    const [editingId, setEditingId] = useState(null);

    // 🔹 Fetch data on mount
    useEffect(() => {
        fetchProducts();
        fetchVariants();
        fetchAttributes();
    }, []);

    useEffect(() => {
        if (editingId && attributes.length) {
            const variant = variants.find((v) => v.id === editingId);
            if (variant) {
                const mappedAttributes = (variant.selectedAttributes || []).map((a) => {
                    const attrInfo = attributes.find((attr) => attr.id === a.attributeId);
                    const valueInfo = attrInfo?.values.find((v) => v.id === a.valueId);
                    return {
                        attributeId: a.attributeId,
                        valueId: a.valueId,
                        attribute: attrInfo?.displayName || "",
                        value: valueInfo?.displayValue || "",
                    };
                });
                setForm((prev) => ({ ...prev, selectedAttributes: mappedAttributes }));
            }
        }
    }, [attributes, editingId, variants]);

    const fetchProducts = async () => {
        const res = await api.get("/products");
        setProducts(res.data || []);
    };

    const fetchVariants = async () => {
        const res = await api.get("/product-variants");
        setVariants(res.data || []);
    };

    const fetchAttributes = async () => {
        try {
            const [attrRes, valRes] = await Promise.all([api.get("/attributes"), api.get("/attribute-values")]);
            const attributesList = attrRes.data || [];
            const values = valRes.data || [];

            const grouped = values.reduce((acc, val) => {
                const { attributeId, displayValue, id } = val;
                const attrInfo = attributesList.find((a) => a.id === attributeId);
                const displayName = attrInfo?.displayName || attrInfo?.name || `Attribute ${attributeId}`;
                if (!acc[attributeId]) {
                    acc[attributeId] = { id: attributeId, displayName, values: [] };
                }
                acc[attributeId].values.push({ id, displayValue });
                return acc;
            }, {});

            setAttributes(Object.values(grouped));
        } catch (err) {
            console.error("Error fetching attributes:", err);
        }
    };

    // Add/Remove attribute rows
    const addAttributeRow = () => {
        setForm((prev) => ({
            ...prev,
            selectedAttributes: [...prev.selectedAttributes, { attributeId: "", valueId: "", value: "", attribute: "" }],
        }));
    };
    const removeAttributeRow = (index) => {
        setForm((prev) => ({
            ...prev,
            selectedAttributes: prev.selectedAttributes.filter((_, i) => i !== index),
        }));
    };
    const handleAttributeChange = (index, field, value) => {
        setForm((prev) => {
            const updated = [...prev.selectedAttributes];
            if (field === "attributeId") {
                const selectedAttr = attributes.find((a) => a.id === Number(value));
                updated[index] = { attributeId: Number(value), attribute: selectedAttr?.displayName || "", valueId: "", value: "" };
            } else if (field === "valueId") {
                const attrId = updated[index].attributeId;
                const selectedAttr = attributes.find((a) => a.id === attrId);
                const selectedVal = selectedAttr?.values.find((v) => v.id === Number(value));
                updated[index].valueId = Number(value);
                updated[index].value = selectedVal?.displayValue || "";
            }
            return { ...prev, selectedAttributes: updated };
        });
    };

    // Images
    const handleNewImageChange = (e) => {
        const files = Array.from(e.target.files);
        setNewImages((prev) => [...prev, ...files]);
    };

    const removeExistingImage = async (index) => {
        const img = existingImages[index];
        if (!img?.id) return;
        try {
            await api.delete(`/variant-images/${img.id}`);
            const updated = existingImages.filter((_, i) => i !== index);
            setExistingImages(updated);
            if (primaryIndex === index) setPrimaryIndex(null);
            else if (primaryIndex > index) setPrimaryIndex((prev) => prev - 1);
        } catch (err) {
            console.error(err);
            alert("Failed to delete existing image");
        }
    };
    const removeNewImage = (index) => {
        setNewImages((prev) => prev.filter((_, i) => i !== index));
        if (primaryIndex === existingImages.length + index) setPrimaryIndex(null);
        else if (primaryIndex > existingImages.length + index) setPrimaryIndex((prev) => prev - 1);
    };

    // Submit form
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = new FormData();
            payload.append("productId", form.productId);
            payload.append("name", form.name);
            payload.append("price", form.price);
            payload.append("stock", form.stock);
            payload.append("isActive", form.isActive);
            payload.append(
                "selectedAttributes",
                JSON.stringify(form.selectedAttributes.filter((a) => a.attributeId && a.valueId))
            );

            const url = editingId ? `/product-variants/${editingId}` : "/product-variants";
            const method = editingId ? "put" : "post";

            const variantRes = await api({ url, method, data: payload });
            const variantId = editingId ? editingId : variantRes.data.id;

            // Upload new images
            if (newImages.length) {
                const formData = new FormData();
                newImages.forEach((file) => formData.append("images", file));
                // Primary relative to newImages
                const newPrimaryIndex =
                    primaryIndex !== null && primaryIndex >= existingImages.length
                        ? primaryIndex - existingImages.length
                        : 0;
                formData.append("primaryIndex", newPrimaryIndex);
                await api.post(`/variant-images/${variantId}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
            }

            // Update primary for existing images if needed
            if (primaryIndex !== null && primaryIndex < existingImages.length) {
                const primaryImageId = existingImages[primaryIndex].id;
                await api.put(`/variant-images/${primaryImageId}/primary`);
            }

            alert(editingId ? "Variant updated!" : "Variant added!");
            // Reset
            setForm({ productId: "", name: "", price: "", stock: "", selectedAttributes: [], isActive: true });
            setExistingImages([]);
            setNewImages([]);
            setPrimaryIndex(null);
            setEditingId(null);
            setFormVisible(false);
            fetchVariants();
        } catch (err) {
            console.error(err);
            alert("Failed to save variant");
        }
    };

    // Edit variant
    const editVariant = async (variant) => {
        const mappedAttributes = (variant.selectedAttributes || []).map((a) => {
            const attrInfo = attributes.find((attr) => attr.id === a.attributeId);
            const valueInfo = attrInfo?.values.find((v) => v.id === a.valueId);
            return { attributeId: a.attributeId, valueId: a.valueId, attribute: attrInfo?.displayName || "", value: valueInfo?.displayValue || "" };
        });

        setForm({ productId: variant.productId, name: variant.name, price: variant.price, stock: variant.stock, selectedAttributes: mappedAttributes, isActive: !!variant.isActive });
        setEditingId(variant.id);

        try {
            const res = await api.get(`/variant-images/${variant.id}`);
            const imgs = res.data || [];
            setExistingImages(imgs);
            setNewImages([]);
            const primaryIdx = imgs.findIndex((img) => img.isPrimary);
            setPrimaryIndex(primaryIdx !== -1 ? primaryIdx : null);
        } catch (err) {
            console.error(err);
            setExistingImages([]);
            setPrimaryIndex(null);
        }

        setFormVisible(true);
    };

    const deleteVariant = async (id) => {
        if (!window.confirm("Delete this variant?")) return;
        await api.delete(`/product-variants/${id}`);
        fetchVariants();
    };

    return (
        <div className="p-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold">Product Variants</h2>
                <button onClick={() => { setFormVisible(true); setEditingId(null); }} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                    + Add Variant
                </button>
            </div>

            {/* Form */}
            {formVisible && (
                <form onSubmit={handleSubmit} className="space-y-4 bg-gray-50 p-4 rounded-lg border mb-8">
                    <h3 className="text-xl font-semibold mb-2">{editingId ? "Edit Variant" : "Add Variant"}</h3>

                    {/* Product */}
                    <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className="border rounded p-2 w-full" required>
                        <option value="">-- Select Product --</option>
                        {products.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
                    </select>

                    {/* Name, Price, Stock */}
                    <input type="text" placeholder="Variant Name" className="border rounded p-2 w-full" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    <div className="flex gap-4">
                        <input type="number" placeholder="Price" className="border rounded p-2 w-full" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                        <input type="number" placeholder="Stock" className="border rounded p-2 w-full" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                    </div>

                    {/* Attributes */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h4 className="font-medium text-lg">Attributes</h4>
                            <button type="button" onClick={addAttributeRow} className="flex items-center gap-1 text-blue-600 hover:text-blue-800"><Plus size={18} /> Add Attribute</button>
                        </div>
                        {form.selectedAttributes.map((attr, index) => (
                            <div key={index} className="flex gap-3 items-center border p-3 rounded bg-white">
                                <select value={attr.attributeId || ""} onChange={(e) => handleAttributeChange(index, "attributeId", e.target.value)} className="border rounded p-2 w-1/2">
                                    <option value="">-- Select Attribute --</option>
                                    {attributes.map((a) => (<option key={a.id} value={a.id}>{a.displayName}</option>))}
                                </select>
                                <select value={attr.valueId || ""} onChange={(e) => handleAttributeChange(index, "valueId", e.target.value)} className="border rounded p-2 w-1/2" disabled={!attr.attributeId}>
                                    <option value="">-- Select Value --</option>
                                    {attributes.find((a) => a.id === Number(attr.attributeId))?.values.map((v) => (<option key={v.id} value={v.id}>{v.displayValue}</option>))}
                                </select>
                                <button type="button" onClick={() => removeAttributeRow(index)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                            </div>
                        ))}
                    </div>

                    {/* Images */}
                    <div className="flex flex-wrap gap-4 mt-2">
                        {existingImages.map((img, index) => (
                            <div key={img.id} className={`relative w-28 h-28 border rounded-lg overflow-hidden ${primaryIndex === index ? "ring-4 ring-blue-500" : ""}`}>
                                <img src={img.imageUrl} alt="Existing" className="w-full h-full object-cover" />
                                <button type="button" onClick={() => removeExistingImage(index)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"><X size={14} /></button>
                                <button type="button" onClick={() => setPrimaryIndex(index)} className={`absolute bottom-1 left-1 text-white rounded-full p-1 ${primaryIndex === index ? "bg-blue-600" : "bg-gray-500"}`}><Star size={14} /></button>
                            </div>
                        ))}
                        {newImages.map((file, index) => (
                            <div key={index + "_new"} className={`relative w-28 h-28 border rounded-lg overflow-hidden ${primaryIndex === existingImages.length + index ? "ring-4 ring-blue-500" : ""}`}>
                                <img src={URL.createObjectURL(file)} alt="Preview" className="w-full h-full object-cover" />
                                <button type="button" onClick={() => removeNewImage(index)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"><X size={14} /></button>
                                <button type="button" onClick={() => setPrimaryIndex(existingImages.length + index)} className={`absolute bottom-1 left-1 text-white rounded-full p-1 ${primaryIndex === existingImages.length + index ? "bg-blue-600" : "bg-gray-500"}`}><Star size={14} /></button>
                            </div>
                        ))}
                        <label htmlFor="variantImages" className="flex flex-col items-center justify-center w-28 h-28 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
                            <UploadCloud size={28} className="text-gray-400" />
                            <span className="text-xs text-gray-500 mt-1">Upload</span>
                            <input id="variantImages" type="file" accept="image/*" multiple onChange={handleNewImageChange} className="hidden" />
                        </label>
                    </div>

                    {/* Active */}
                    <label className="flex items-center gap-2 mt-2">
                        <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                        <span>Active</span>
                    </label>

                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">{editingId ? "Update Variant" : "Add Variant"}</button>
                </form>
            )}

            {/* Variants Table */}
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden">
                <thead className="bg-gray-100">
                <tr>
                    <th className="border p-2">S.No</th>
                    <th className="border p-2">Product</th>
                    <th className="border p-2">Image</th>
                    <th className="border p-2">Name</th>
                    <th className="border p-2">Attributes</th>
                    <th className="border p-2">Price</th>
                    <th className="border p-2">Stock</th>
                    <th className="border p-2">Active</th>
                    <th className="border p-2">Action</th>
                </tr>
                </thead>
                <tbody>
                {variants.map((v, i) => (
                    <tr key={v.id} className="hover:bg-gray-50">
                        <td className="border p-2 text-center">{i + 1}</td>
                        <td className="border p-2">{products.find((p) => p.id === v.productId)?.name || "-"}</td>
                        <td className="border p-2 text-center">
                            {v.image_url ? <img src={v.image_url} alt="Variant" className="w-16 h-16 object-cover rounded" /> : "-"}
                        </td>
                        <td className="border p-2">{v.name}</td>
                        <td className="border p-2">
                            {v.selectedAttributes?.length
                                ? Object.entries(
                                    v.selectedAttributes.reduce((acc, a) => {
                                        if (!acc[a.attribute]) acc[a.attribute] = [];
                                        acc[a.attribute].push(a.value);
                                        return acc;
                                    }, {})
                                )
                                    .map(([attr, values]) => `${attr}: ${values.join(", ")}`)
                                    .join(" | ")
                                : "-"}
                        </td>
                        <td className="border p-2 text-center">₹{v.price}</td>
                        <td className="border p-2 text-center">{v.stock}</td>
                        <td className="border p-2 text-center">{v.isActive ? "✅" : "❌"}</td>
                        <td className="border p-2 text-center flex justify-center gap-2">
                            <button onClick={() => editVariant(v)} className="text-blue-600 hover:text-blue-800">✏️</button>
                            <button onClick={() => deleteVariant(v.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default VariantManager;
