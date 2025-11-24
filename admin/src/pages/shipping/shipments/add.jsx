import React, { useState } from "react";
import api from "../../../services/api.js";
import { useNavigate } from "react-router-dom";

export default function AddShipment() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        orderId: "",
        carrier: "",
        trackingNumber: "",
        status: "pending",
        shippedAt: "",
        deliveredAt: "",
        trackingUrl: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/shipping/shipments", form);
            alert("Shipment added successfully");
            navigate("/cms/shipping/shipments");
        } catch (err) {
            console.error(err);
            alert("Failed to add shipment");
        }
    };

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <h1 className="text-2xl font-semibold mb-4">Add Shipment</h1>

            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    name="orderId"
                    value={form.orderId}
                    onChange={handleChange}
                    placeholder="Order ID"
                    className="border rounded-lg w-full p-2"
                    required
                />

                <input
                    name="carrier"
                    value={form.carrier}
                    onChange={handleChange}
                    placeholder="Carrier (e.g. FedEx, DHL)"
                    className="border rounded-lg w-full p-2"
                />

                <input
                    name="trackingNumber"
                    value={form.trackingNumber}
                    onChange={handleChange}
                    placeholder="Tracking Number"
                    className="border rounded-lg w-full p-2"
                />

                <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="border rounded-lg w-full p-2"
                >
                    <option value="pending">Pending</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                </select>

                <input
                    type="datetime-local"
                    name="shippedAt"
                    value={form.shippedAt}
                    onChange={handleChange}
                    className="border rounded-lg w-full p-2"
                />

                <input
                    type="datetime-local"
                    name="deliveredAt"
                    value={form.deliveredAt}
                    onChange={handleChange}
                    className="border rounded-lg w-full p-2"
                />

                <input
                    name="trackingUrl"
                    value={form.trackingUrl}
                    onChange={handleChange}
                    placeholder="Tracking URL"
                    className="border rounded-lg w-full p-2"
                />

                <button
                    type="submit"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                    Add Shipment
                </button>
            </form>
        </div>
    );
}
