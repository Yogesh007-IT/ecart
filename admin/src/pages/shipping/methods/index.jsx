import React, { useEffect, useState } from "react";
import api from "../../../services/api.js";
import { Link } from "react-router-dom";

export default function ShippingMethodsList() {
    const [methods, setMethods] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMethods = async () => {
        try {
            const res = await api.get("/shipping/methods");
            setMethods(res.data?.data || []);
        } catch (err) {
            console.error("Error fetching methods:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMethods();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this shipping method?")) return;
        try {
            await api.delete(`/shipping/methods/${id}`);
            fetchMethods();
        } catch {
            alert("Failed to delete method");
        }
    };

    if (loading) return <p className="p-6">Loading...</p>;

    return (
        <div className="p-6 space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-semibold">Shipping Methods</h1>
                <Link
                    to="/cms/shipping/methods/add"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    + Add Method
                </Link>
            </div>

            <div className="overflow-x-auto border rounded-lg shadow-sm">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-100 text-gray-600">
                    <tr>
                        <th className="p-3 text-left">Name</th>
                        <th className="p-3 text-left">Price</th>
                        <th className="p-3 text-left">Estimated Days</th>
                        <th className="p-3 text-left">Free Shipping</th>
                        <th className="p-3 text-left">Active</th>
                        <th className="p-3 text-left">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {methods.map((m) => (
                        <tr key={m.id} className="border-t hover:bg-gray-50">
                            <td className="p-3">{m.name}</td>
                            <td className="p-3">₹{m.price}</td>
                            <td className="p-3">{m.estimatedDays || "-"}</td>
                            <td className="p-3">
                                {m.freeShippingThreshold
                                    ? `Over ₹${m.freeShippingThreshold}`
                                    : "—"}
                            </td>
                            <td className="p-3">
                                {m.isActive ? (
                                    <span className="text-green-600 font-medium">Active</span>
                                ) : (
                                    <span className="text-red-600 font-medium">Inactive</span>
                                )}
                            </td>
                            <td className="p-3 flex space-x-3">
                                <Link
                                    to={`/cms/shipping/methods/add?id=${m.id}`}
                                    className="text-blue-600 hover:underline"
                                >
                                    Edit
                                </Link>
                                <button
                                    onClick={() => handleDelete(m.id)}
                                    className="text-red-600 hover:underline"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}

                    {methods.length === 0 && (
                        <tr>
                            <td
                                colSpan="6"
                                className="p-4 text-center text-gray-500 italic"
                            >
                                No shipping methods found
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
