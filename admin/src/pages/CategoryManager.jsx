import React, { useState, useEffect } from "react";
import CategoryForm from "../components/CategoryForm.jsx";
import CategoryList from "../components/CategoryList.jsx";
import api from "../services/api.js";

function CategoryManager() {
    const [categories, setCategories] = useState([]);
    const [editCategory, setEditCategory] = useState(null);

    // ✅ Fetch all categories
    const fetchCategories = async () => {
        try {
            const { data } = await api.get("/categories");
            setCategories(data);
        } catch (err) {
            console.error("❌ Error fetching categories:", err);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // ✅ Create category
    const addCategory = async (categoryData) => {
        try {
            await api.post("/categories", categoryData);
            fetchCategories();
        } catch (err) {
            console.error("❌ Error adding category:", err);
        }
    };

    // ✅ Update category
    const updateCategory = async (id, categoryData) => {
        try {
            await api.put(`/categories/${id}`, categoryData);
            setEditCategory(null);
            fetchCategories();
        } catch (err) {
            console.error("❌ Error updating category:", err);
        }
    };

    // ✅ Delete category
    const deleteCategory = async (id) => {
        try {
            await api.delete(`/categories/${id}`);
            setCategories((prev) => prev.filter((cat) => cat.id !== id));
        } catch (err) {
            console.error("❌ Error deleting category:", err);
        }
    };

    return (
        <div className="max-w-4xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-xl">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
                🗂 Manage Categories
            </h2>

            <CategoryForm
                addCategory={addCategory}
                updateCategory={updateCategory}
                editCategory={editCategory}
                categories={categories}
            />

            <CategoryList
                categories={categories}
                setEditCategory={setEditCategory}
                deleteCategory={deleteCategory}
            />
        </div>
    );
}

export default CategoryManager;
