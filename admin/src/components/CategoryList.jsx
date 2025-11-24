import React from "react";

function CategoryList({ categories, setEditCategory, deleteCategory }) {
    if (!categories.length)
        return <p className="text-gray-500 text-center italic">No categories found.</p>;

    return (
        <table className="w-full border border-gray-200 rounded-lg overflow-hidden text-sm">
            <thead className="bg-gray-100 text-gray-700">
            <tr>
                <th className="p-2 text-left">Name</th>
                <th className="p-2">Active</th>
                <th className="p-2">Order</th>
                <th className="p-2">Actions</th>
            </tr>
            </thead>
            <tbody>
            {categories.map((cat) => (
                <tr
                    key={cat.id}
                    className="border-t hover:bg-gray-50 transition"
                >
                    <td className="p-2">{cat.name}</td>
                    <td className="p-2 text-center">
                        {cat.isActive ? "✅" : "❌"}
                    </td>
                    <td className="p-2 text-center">{cat.displayOrder}</td>
                    <td className="p-2 text-center space-x-2">
                        <button
                            onClick={() => setEditCategory(cat)}
                            className="px-2 py-1 bg-green-100 text-green-700 hover:bg-green-200 rounded"
                        >
                            Edit
                        </button>
                        <button
                            onClick={() => deleteCategory(cat.id)}
                            className="px-2 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded"
                        >
                            Delete
                        </button>
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}

export default CategoryList;
