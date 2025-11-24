import React, { useState, useEffect } from "react";
import api from "../services/api";

const BrandManager = () => {
    const [brands, setBrands] = useState([]);
    const [form, setForm] = useState({ id: null, name: "", description: "", website: "", is_active: true });
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);

    // ✅ Fetch all brands
    const fetchBrands = async () => {
        try {
            const res = await api.get("/brands");
            setBrands(res.data);
        } catch (err) {
            console.error("Error fetching brands:", err);
        }
    };

    useEffect(() => {
        fetchBrands();
    }, []);

    // ✅ Handle input change
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    };

    // ✅ Save brand (Create or Update)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (form.id) {
                await api.put(`/brands/${form.id}`, form);
            } else {
                await api.post("/brands", form);
            }
            fetchBrands();
            setShowForm(false);
            setForm({ id: null, name: "", description: "", website: "", is_active: true });
        } catch (err) {
            console.error("Error saving brand:", err);
        } finally {
            setLoading(false);
        }
    };

    // ✅ Edit brand
    const handleEdit = (brand) => {
        setForm(brand);
        setShowForm(true);
    };

    // ✅ Delete brand
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this brand?")) return;
        try {
            await api.delete(`/brands/${id}`);
            fetchBrands();
        } catch (err) {
            console.error("Error deleting brand:", err);
        }
    };

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Brand Management</h1>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                >
                    {showForm ? "Close" : "Add Brand"}
                </button>
            </div>

            {/* Form */}
            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="bg-white shadow-md rounded-lg p-6 mb-8 max-w-2xl border"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring focus:ring-blue-200"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                            <input
                                type="text"
                                name="website"
                                value={form.website || ""}
                                onChange={handleChange}
                                placeholder="https://example.com"
                                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring focus:ring-blue-200"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea
                                name="description"
                                value={form.description || ""}
                                onChange={handleChange}
                                rows="3"
                                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring focus:ring-blue-200"
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                name="is_active"
                                checked={form.isActive}
                                onChange={handleChange}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                            />
                            <label className="text-sm text-gray-700">Active</label>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                        >
                            {loading ? "Saving..." : form.id ? "Update Brand" : "Create Brand"}
                        </button>
                    </div>
                </form>
            )}

            {/* Table */}
            <div className="bg-white shadow-md rounded-lg overflow-x-auto border">
                <table className="min-w-full border-collapse">
                    <thead className="bg-gray-100">
                    <tr>
                        <th className="text-left px-4 py-2 border-b">#</th>
                        <th className="text-left px-4 py-2 border-b">Name</th>
                        <th className="text-left px-4 py-2 border-b">Website</th>
                        <th className="text-left px-4 py-2 border-b">Active</th>
                        <th className="text-left px-4 py-2 border-b">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {brands.length > 0 ? (
                        brands.map((brand, idx) => (
                            <tr key={brand.id} className="hover:bg-gray-50">
                                <td className="px-4 py-2 border-b">{idx + 1}</td>
                                <td className="px-4 py-2 border-b font-medium text-gray-800">{brand.name}</td>
                                <td className="px-4 py-2 border-b text-blue-600">
                                    {brand.website ? (
                                        <a href={brand.website} target="_blank" rel="noreferrer">
                                            {brand.website}
                                        </a>
                                    ) : (
                                        "-"
                                    )}
                                </td>
                                <td className="px-4 py-2 border-b">
                                    {brand.isActive ? (
                                        <span className="text-green-600 font-semibold">Yes</span>
                                    ) : (
                                        <span className="text-red-500 font-semibold">No</span>
                                    )}
                                </td>
                                <td className="px-4 py-2 border-b space-x-2">
                                    <button
                                        onClick={() => handleEdit(brand)}
                                        className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded-md"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(brand.id)}
                                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-md"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5" className="text-center text-gray-500 py-6">
                                No brands found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BrandManager;
