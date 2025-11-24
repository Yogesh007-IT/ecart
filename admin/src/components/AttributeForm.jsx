import React, { useState, useEffect } from "react";

function AttributeForm({ addAttribute, updateAttribute, editAttribute }) {
    const [formData, setFormData] = useState({
        name: "",
        displayName: "",
        isActive: true,
    });

    useEffect(() => {
        if (editAttribute) {
            setFormData({
                name: editAttribute.name || "",
                displayName: editAttribute.displayName || "",
                isActive: editAttribute.isActive ?? true,
            });
        }
    }, [editAttribute]);

    const handleChange = (e) => {
        const { name, type, checked, value } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editAttribute) {
            updateAttribute(editAttribute.id, formData);
        } else {
            addAttribute(formData);
        }
        setFormData({ name: "", displayName: "", isActive: true });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-2 gap-4 mb-6 bg-white p-4 rounded-lg shadow border border-gray-200"
        >
            <input
                type="text"
                name="name"
                placeholder="Attribute Name (unique)"
                value={formData.name}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            />

            <input
                type="text"
                name="displayName"
                placeholder="Display Name"
                value={formData.displayName}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            />

            <label className="flex items-center gap-2 text-sm col-span-2">
                <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                />
                <span>Active</span>
            </label>

            <button
                type="submit"
                className={`col-span-2 px-4 py-2 text-sm font-semibold rounded-lg text-white transition ${
                    editAttribute
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-blue-600 hover:bg-blue-700"
                }`}
            >
                {editAttribute ? "Update Attribute" : "Add Attribute"}
            </button>
        </form>
    );
}

export default AttributeForm;
