import React, { useEffect, useState } from "react";
import api from "../../../services/api.js";

export default function ShipmentsList() {
    const [shipments, setShipments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchShipments = async () => {
        try {
            const res = await api.get("/shipping/shipments");
            setShipments(res.data?.data || []);
        } catch (err) {
            console.error("Failed to fetch shipments:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchShipments();
    }, []);

    if (loading) return <p className="p-6">Loading...</p>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold mb-4">Shipments</h1>

            <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-100 text-gray-600">
                    <tr>
                        <th className="p-3 text-left">Order</th>
                        <th className="p-3 text-left">Carrier</th>
                        <th className="p-3 text-left">Tracking</th>
                        <th className="p-3 text-left">Status</th>
                        <th className="p-3 text-left">Shipped</th>
                        <th className="p-3 text-left">Delivered</th>
                    </tr>
                    </thead>
                    <tbody>
                    {shipments.map((s) => (
                        <tr key={s.id} className="border-t hover:bg-gray-50">
                            <td className="p-3">#{s.order_id}</td>
                            <td className="p-3">{s.carrier || "—"}</td>
                            <td className="p-3">{s.tracking_number || "—"}</td>
                            <td className="p-3 capitalize">{s.status}</td>
                            <td className="p-3">
                                {s.shipped_at
                                    ? new Date(s.shipped_at).toLocaleDateString()
                                    : "—"}
                            </td>
                            <td className="p-3">
                                {s.delivered_at
                                    ? new Date(s.delivered_at).toLocaleDateString()
                                    : "—"}
                            </td>
                        </tr>
                    ))}
                    {shipments.length === 0 && (
                        <tr>
                            <td colSpan={6} className="text-center py-4 text-gray-500">
                                No shipments found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
