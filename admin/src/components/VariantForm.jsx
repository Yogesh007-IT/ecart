import React, { useState, useEffect } from "react";
import api from "../services/api";

function VariantForm({ addVariant, updateVariant, editVariant, setEditVariant }) {
    const [formData, setFormData] = useState({
        product_id: "",
        name: "",
        selectedAttributes: [],
        price: "",
        stock: "",
        image_url: "",
        is_active: true,
    });

    const [groupedAttributes, setGroupedAttributes] = useState({});
    const [attributeValues, setAttributeValues] = useState([]);
    console.log(attributeValues)

    // ✅ Fetch all attribute values
    useEffect(() => {
        const fetchAttributes = async () => {
            try {
                const res = await api.get("/attribute-values");
                const data = res.data || [];

                setAttributeValues(data);

                // ✅ group by attribute name or attributeId
                const grouped = data.reduce((acc, attr) => {
                    const key = attr.attributeName || `Attribute ${attr.attributeId}`;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(attr);
                    return acc;
                }, {});

                setGroupedAttributes(grouped);
            } catch (err) {
                console.error("Failed to fetch attributes:", err);
            }
        };
        fetchAttributes();
    }, []);

    // ✅ Prefill form when editing
    useEffect(() => {
        if (editVariant) {
            setFormData({
                product_id: editVariant.product_id || "",
                name: editVariant.name || "",
                selectedAttributes: editVariant.selectedAttributes || [],
                price: editVariant.price || "",
                stock: editVariant.stock || "",
                image_url: editVariant.image_url || "",
                is_active: editVariant.is_active ?? true,
            });
        }
    }, [editVariant]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // ✅ Handle dropdown attribute change
    const handleAttributeChange = (attributeName, valueId) => {
        setFormData((prev) => {
            // remove existing from same attribute group
            const filtered = (prev.selectedAttributes || []).filter((id) => {
                const attr = attributeValues.find((a) => a.id === id);
                return attr?.attributeName !== attributeName;
            });

            return {
                ...prev,
                selectedAttributes: valueId
                    ? [...filtered, parseInt(valueId)]
                    : filtered,
            };
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editVariant) {
            updateVariant(editVariant.id, formData);
            setEditVariant(null);
        } else {
            addVariant(formData);
        }

        setFormData({
            product_id: "",
            name: "",
            selectedAttributes: [],
            price: "",
            stock: "",
            image_url: "",
            is_active: true,
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200"
        >
            {/* Product ID */}
            <input
                type="number"
                name="product_id"
                placeholder="Product ID"
                value={formData.product_id}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg px-3 py-2"
            />

            {/* Variant Name */}
            <input
                type="text"
                name="name"
                placeholder="Variant Name"
                value={formData.name}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg px-3 py-2"
            />

            {/* Price */}
            <input
                type="number"
                step="0.01"
                name="price"
                placeholder="Price"
                value={formData.price}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg px-3 py-2"
            />

            {/* Stock */}
            <input
                type="number"
                name="stock"
                placeholder="Stock"
                value={formData.stock}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-3 py-2"
            />

            {/* Image URL */}
            <input
                type="url"
                name="image_url"
                placeholder="Image URL"
                value={formData.image_url}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-3 py-2"
            />

            {/* Status */}
            <label className="flex items-center gap-2">
                <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                />
                Active
            </label>

            {/* 🧩 Dropdowns for attributes */}
            <div className="md:col-span-3 mt-2">
                {Object.entries(groupedAttributes).map(([attrName, values]) => (
                    <div key={attrName} className="mb-3">
                        <label className="font-medium text-sm block mb-1">
                            {attrName}
                        </label>
                        <select
                            className="border border-gray-300 rounded-lg px-3 py-2 w-full md:w-1/3"
                            value={
                                formData.selectedAttributes.find((id) =>
                                    values.some((a) => a.id === id)
                                ) || ""
                            }
                            onChange={(e) =>
                                handleAttributeChange(attrName, e.target.value)
                            }
                        >
                            <option value="">Select {attrName}</option>
                            {values.map((attr) => (
                                <option key={attr.id} value={attr.id}>
                                    {attr.displayValue || attr.value}
                                </option>
                            ))}
                        </select>
                    </div>
                ))}
            </div>

            {/* Submit Button */}
            <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 md:col-span-3"
            >
                {editVariant ? "Update Variant" : "Add Variant"}
            </button>
        </form>
    );
}

export default VariantForm;
