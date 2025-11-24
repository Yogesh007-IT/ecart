import React, { useState, useEffect } from "react";
import { Upload, X } from "lucide-react";
import api from "../services/api"; // Axios instance

function CategoryForm({ addCategory, updateCategory, editCategory, categories }) {
    const emptyForm = {
        name: "",
        description: "",
        parent_id: null,
        image: "",
        icon: "",
        is_active: true,
        display_order: 0,
        meta_title: "",
        meta_description: "",
    };

    const [formData, setFormData] = useState(emptyForm);
    const [uploading, setUploading] = useState({ image: false, icon: false });

    // ✅ Load data when editing a category
    useEffect(() => {
        if (editCategory) {
            setFormData({
                name: editCategory.name || "",
                description: editCategory.description || "",
                parent_id: editCategory.parentId || "",
                image: editCategory.image || "",
                icon: editCategory.icon || "",
                is_active: editCategory.isActive ?? true,
                display_order: editCategory.displayOrder ?? 0,
                meta_title: editCategory.metaTitle || "",
                meta_description: editCategory.metaDescription || "",
            });
        } else {
            setFormData(emptyForm);
        }
    }, [editCategory]);

    // ✅ Handle input field change
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]:
                type === "checkbox"
                    ? checked
                    : name === "display_order"
                        ? Number(value)
                        : value,
        }));
    };

    // ✅ Upload image/icon
    const handleFileUpload = async (e, fieldName) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading((prev) => ({ ...prev, [fieldName]: true }));

        try {
            const formDataObj = new FormData();
            formDataObj.append("image", file);

            const res = await api.post("/categories/upload", formDataObj, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            setFormData((prev) => ({ ...prev, [fieldName]: res.data.url }));
        } catch (error) {
            console.error("❌ Upload error:", error);
            alert(`Failed to upload ${fieldName}`);
        } finally {
            setUploading((prev) => ({ ...prev, [fieldName]: false }));
        }
    };

    // ✅ Submit handler (Create / Update)
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            alert("Category name is required!");
            return;
        }

        if (editCategory) {
            await updateCategory(editCategory.id, formData);
        } else {
            await addCategory(formData);
        }

        setFormData(emptyForm);
    };

    // ✅ Render Upload Field (Preview + Upload)
    const renderUploadField = (fieldName, label) => {
        const isUploading = uploading[fieldName];
        const imageUrl = formData[fieldName];

        return (
            <div className="flex flex-col items-center justify-center border border-gray-300 rounded-lg p-4 relative bg-white">
                {imageUrl ? (
                    <>
                        <img
                            src={imageUrl}
                            alt={label}
                            className={`${
                                fieldName === "icon" ? "w-24 h-24" : "w-28 h-28"
                            } object-cover rounded-lg border`}
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setFormData((prev) => ({ ...prev, [fieldName]: "" }))
                            }
                            className="absolute top-1 right-1 bg-white border border-gray-300 rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-gray-100"
                        >
                            <X size={14} />
                        </button>
                    </>
                ) : (
                    <label className="cursor-pointer flex flex-col items-center gap-2 text-gray-500">
                        <Upload size={28} />
                        <span className="text-xs">
              {isUploading ? "Uploading..." : `Upload ${label}`}
            </span>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, fieldName)}
                            hidden
                        />
                    </label>
                )}
            </div>
        );
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-2 gap-4 mb-8 bg-gray-50 p-4 rounded-lg border border-gray-200"
        >
            {/* Category Name */}
            <input
                type="text"
                name="name"
                placeholder="Category Name *"
                value={formData.name}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            />

            {/* Meta Title */}
            <input
                type="text"
                name="meta_title"
                placeholder="Meta Title"
                value={formData.meta_title}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />

            {/* Description */}
            <textarea
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleChange}
                className="col-span-2 border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />

            {/* Meta Description */}
            <textarea
                name="meta_description"
                placeholder="Meta Description"
                value={formData.meta_description}
                onChange={handleChange}
                className="col-span-2 border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />

            {/* Parent Category */}
            <select
                name="parent_id"
                value={formData.parent_id}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
                <option value="">No Parent</option>
                {categories
                    .filter((cat) => !editCategory || cat.id !== editCategory.id)
                    .map((cat) => (
                        <option key={cat.id} value={cat.id}>
                            {cat.name}
                        </option>
                    ))}
            </select>

            {/* Display Order */}
            <input
                type="number"
                name="display_order"
                placeholder="Display Order"
                value={formData.display_order}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />

            {/* ✅ Image Upload */}
            {renderUploadField("image", "Image")}

            {/* ✅ Icon Upload */}
            {renderUploadField("icon", "Icon")}

            {/* Active Checkbox */}
            <label className="flex items-center gap-2 text-sm col-span-2">
                <input
                    type="checkbox"
                    name="is_active"
                    checked={!!formData.is_active}
                    onChange={handleChange}
                />
                <span>Active Status</span>
            </label>

            {/* Submit Button */}
            <button
                type="submit"
                className={`col-span-2 px-4 py-2 text-sm font-semibold rounded-lg text-white transition ${
                    editCategory
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-blue-600 hover:bg-blue-700"
                }`}
            >
                {editCategory ? "Update Category" : "Add Category"}
            </button>
        </form>
    );
}

export default CategoryForm;
