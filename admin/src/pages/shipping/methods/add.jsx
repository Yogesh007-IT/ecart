import React, { useEffect, useState } from "react";
import api from "../../../services/api.js";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function AddShippingMethod() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const id = params.get("id");

    const [form, setForm] = useState({
        name: "",
        description: "",
        price: "",
        estimatedDays: "",
        freeShippingThreshold: "",
        isActive: true,
    });

    useEffect(() => {
        if (id) {
            api.get(`/shipping/methods/${id}`).then((res) => {
                setForm(res.data?.data || {});
            });
        }
    }, [id]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (id) {
                await api.put(`/shipping/methods/${id}`, form);
            } else {
                await api.post("/shipping/methods", form);
            }
            navigate("/cms/shipping/methods");
        } catch (err) {
            console.error(err);
            alert("Failed to save method");
        }
    };

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <h1 className="text-2xl font-semibold mb-4">
                {id ? "Edit Shipping Method" : "Add Shipping Method"}
            </h1>

            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Method Name"
                    className="border rounded-lg w-full p-2"
                    required
                />

                <textarea
                    name="description"
                    value={form.description || ""}
                    onChange={handleChange}
                    placeholder="Description"
                    className="border rounded-lg w-full p-2"
                />

                <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Shipping Price"
                    className="border rounded-lg w-full p-2"
                    required
                />

                <input
                    type="number"
                    name="estimatedDays"
                    value={form.estimatedDays || ""}
                    onChange={handleChange}
                    placeholder="Estimated Delivery Days"
                    className="border rounded-lg w-full p-2"
                />

                <input
                    type="number"
                    name="freeShippingThreshold"
                    value={form.freeShippingThreshold || ""}
                    onChange={handleChange}
                    placeholder="Free Shipping Threshold"
                    className="border rounded-lg w-full p-2"
                />

                <label className="flex items-center space-x-2">
                    <input
                        type="checkbox"
                        name="isActive"
                        checked={form.isActive}
                        onChange={handleChange}
                    />
                    <span>Active</span>
                </label>

                <button
                    type="submit"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                    {id ? "Update Method" : "Create Method"}
                </button>
            </form>
        </div>
    );
}
