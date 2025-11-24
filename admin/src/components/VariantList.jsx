import React from "react";

function VariantList({ variants, setEditVariant, deleteVariant }) {
    // Helper: Format attributes nicely
    const formatAttributes = (attrs) => {
        if (!attrs || attrs.length === 0) return "—";

        // Example: [{ attributeName: "Color", value: "Red" }, { attributeName: "Size", value: "L" }]
        return attrs
            .map((attr) => {
                if (typeof attr === "string") return attr; // fallback for legacy data
                return `${attr.attributeName || attr.name || "Attribute"}: ${attr.displayValue || attr.value || "—"}`;
            })
            .join(", ");
    };

    return (
        <div className="bg-white border rounded-lg overflow-hidden">
            <table className="w-full border-collapse">
                <thead className="bg-gray-100">
                <tr>
                    <th className="text-left px-4 py-2 border-b">ID</th>
                    <th className="text-left px-4 py-2 border-b">Product ID</th>
                    <th className="text-left px-4 py-2 border-b">Name</th>
                    <th className="text-left px-4 py-2 border-b">Attributes</th>
                    <th className="text-left px-4 py-2 border-b">Stock</th>
                    <th className="text-left px-4 py-2 border-b">Status</th>
                    <th className="text-left px-4 py-2 border-b">Actions</th>
                </tr>
                </thead>
                <tbody>
                {variants.length > 0 ? (
                    variants.map((variant) => (
                        <tr key={variant.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2 border-b">{variant.id}</td>
                            <td className="px-4 py-2 border-b">{variant.product_id}</td>
                            <td className="px-4 py-2 border-b">{variant.name}</td>
                            <td className="px-4 py-2 border-b">
                                {Array.isArray(variant.selectedAttributes)
                                    ? formatAttributes(variant.selectedAttributes)
                                    : "—"}
                            </td>
                            <td className="px-4 py-2 border-b">{variant.stock}</td>
                            <td className="px-4 py-2 border-b">
                                {variant.is_active ? (
                                    <span className="text-green-600 font-medium">Active</span>
                                ) : (
                                    <span className="text-gray-500">Inactive</span>
                                )}
                            </td>
                            <td className="px-4 py-2 border-b space-x-2">
                                <button
                                    onClick={() => setEditVariant(variant)}
                                    className="text-blue-600 hover:underline"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => deleteVariant(variant.id)}
                                    className="text-red-600 hover:underline"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan="7" className="text-center py-4 text-gray-500">
                            No variants found
                        </td>
                    </tr>
                )}
                </tbody>
            </table>
        </div>
    );
}

export default VariantList;
