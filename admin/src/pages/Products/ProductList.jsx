import React, { useEffect, useState } from "react";
import api from "../../services/api";
import ProductForm from "./ProductForm";

export default function ProductList() {
    const [products, setProducts] = useState([]);
    const [editingProduct, setEditingProduct] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");

    // ✅ Fetch products
    const fetchProducts = async () => {
        try {
            const res = await api.get(`/products?search=${search}`);
            setProducts(res.data || []);
        } catch (err) {
            console.error("❌ Failed to fetch products:", err);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [search]);

    // ✅ Delete product
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        try {
            await api.delete(`/products/${id}`);
            fetchProducts();
        } catch (err) {
            console.error("❌ Failed to delete product:", err);
        }
    };

    // ✅ When product is saved or updated
    const handleSaved = () => {
        fetchProducts();
        setShowForm(false);
        setEditingProduct(null);
    };

    // ✅ When modal is closed without saving
    const handleCloseForm = () => {
        setShowForm(false);
        setEditingProduct(null);
    };

    return (
        <div className="p-6 min-h-screen bg-gray-50">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-gray-800">🛍️ Products</h1>
                <button
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg shadow transition"
                    onClick={() => {
                        setEditingProduct(null);
                        setShowForm(true);
                    }}
                >
                    + Add Product
                </button>
            </div>

            {/* Search */}
            <div className="mb-6">
                <input
                    type="text"
                    placeholder="🔍 Search products..."
                    className="border border-gray-300 rounded-lg px-4 py-2 w-full sm:w-80 focus:ring focus:ring-blue-200 focus:border-blue-400 outline-none transition"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Product Table */}
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <table className="min-w-full text-sm text-left border-collapse">
                    <thead className="bg-gray-100 text-gray-700 text-sm uppercase tracking-wider">
                    <tr>
                        <th className="p-3 border-b">#</th>
                        <th className="p-3 border-b">Image</th>
                        <th className="p-3 border-b">Name</th>
                        <th className="p-3 border-b">Price</th>
                        <th className="p-3 border-b">Stock</th>
                        <th className="p-3 border-b">Featured</th>
                        <th className="p-3 border-b">Status</th>
                        <th className="p-3 border-b text-center">Actions</th>
                    </tr>
                    </thead>

                    <tbody>
                    {products.length === 0 && (
                        <tr>
                            <td
                                colSpan="8"
                                className="p-6 text-center text-gray-500 italic bg-gray-50"
                            >
                                No products found
                            </td>
                        </tr>
                    )}

                    {products.map((p, index) => {
                        const primary =
                            p.images?.find((img) => img.isPrimary)?.imageUrl ||
                            p.images?.[0]?.imageUrl ||
                            null;

                        return (
                            <tr
                                key={p.id}
                                className={`hover:bg-blue-50 transition ${
                                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                                }`}
                            >
                                <td className="p-3 border-b">{p.id}</td>
                                <td className="p-3 border-b">
                                    {primary ? (
                                        <img
                                            src={primary}
                                            alt={p.name}
                                            className="w-12 h-12 object-cover rounded-md border"
                                        />
                                    ) : (
                                        <div className="w-12 h-12 bg-gray-100 flex items-center justify-center text-gray-400 rounded-md">
                                            🖼️
                                        </div>
                                    )}
                                </td>
                                <td className="p-3 border-b font-medium text-gray-800">
                                    {p.name}
                                </td>
                                <td className="p-3 border-b text-gray-700">₹{p.price}</td>
                                <td
                                    className={`p-3 border-b font-semibold ${
                                        p.stock <= p.lowStockThreshold
                                            ? "text-red-600"
                                            : "text-green-600"
                                    }`}
                                >
                                    {p.stock}
                                </td>
                                <td className="p-3 border-b">
                                    {p.isFeatured ? (
                                        <span className="px-2 py-1 text-xs font-semibold text-green-700 bg-green-100 rounded-full">
                        Yes
                      </span>
                                    ) : (
                                        <span className="px-2 py-1 text-xs font-semibold text-gray-600 bg-gray-100 rounded-full">
                        No
                      </span>
                                    )}
                                </td>
                                <td className="p-3 border-b">
                                    {p.isActive ? (
                                        <span className="px-2 py-1 text-xs font-semibold text-green-700 bg-green-100 rounded-full">
                        Active
                      </span>
                                    ) : (
                                        <span className="px-2 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded-full">
                        Inactive
                      </span>
                                    )}
                                </td>
                                <td className="p-3 border-b text-center space-x-2">
                                    <button
                                        onClick={() => {
                                            setEditingProduct(p);
                                            setShowForm(true);
                                        }}
                                        className="text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(p.id)}
                                        className="text-red-600 hover:text-red-800 font-medium"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>

            {/* 🧩 Product Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white w-full max-w-2xl p-6 rounded-lg shadow-lg relative">
                        <button
                            onClick={handleCloseForm}
                            className="absolute top-2 right-3 text-gray-600 hover:text-gray-900 text-xl"
                        >
                            ✕
                        </button>

                        <h2 className="text-2xl font-bold mb-4">
                            {editingProduct ? "✏️ Edit Product" : "➕ Add Product"}
                        </h2>

                        <ProductForm
                            product={editingProduct}
                            onSaved={handleSaved} // ✅ for success
                            onClose={handleCloseForm} // ✅ for cancel or close
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
