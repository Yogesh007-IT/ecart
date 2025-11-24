import React, { useState } from "react";
import api from "../../services/api.js";
import { useNavigate } from "react-router-dom";

const AddCoupon = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        code: "",
        description: "",
        discountType: "percentage",
        discountValue: "",
        minOrderAmount: "",
        maxDiscountAmount: "",
        usageLimit: "",
        usagePerUser: "1",
        validFrom: "",
        validUntil: "",
        applicableCategories: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                ...form,
                discountValue: parseFloat(form.discountValue),
                minOrderAmount: parseFloat(form.minOrderAmount),
                maxDiscountAmount: parseFloat(form.maxDiscountAmount),
                usageLimit: parseInt(form.usageLimit),
                usagePerUser: parseInt(form.usagePerUser),
                applicableCategories: form.applicableCategories
                    ? form.applicableCategories.split(",").map((c) => c.trim())
                    : [],
            };

            await api.post("/coupons", payload);
            alert("✅ Coupon created successfully!");
            navigate("/cms/coupons");
        } catch (error) {
            console.error("Error creating coupon:", error);
            alert("❌ Failed to create coupon");
        }
    };

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <h1 className="text-2xl font-semibold mb-4">Add New Coupon</h1>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block font-medium">Coupon Code</label>
                    <input
                        name="code"
                        value={form.code}
                        onChange={handleChange}
                        className="border rounded-lg w-full p-2"
                        required
                    />
                </div>

                <div>
                    <label className="block font-medium">Description</label>
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        className="border rounded-lg w-full p-2"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block font-medium">Discount Type</label>
                        <select
                            name="discountType"
                            value={form.discountType}
                            onChange={handleChange}
                            className="border rounded-lg w-full p-2"
                        >
                            <option value="percentage">Percentage</option>
                            <option value="fixed">Fixed Amount</option>
                        </select>
                    </div>

                    <div>
                        <label className="block font-medium">Discount Value</label>
                        <input
                            type="number"
                            name="discountValue"
                            value={form.discountValue}
                            onChange={handleChange}
                            className="border rounded-lg w-full p-2"
                            required
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block font-medium">Valid From</label>
                        <input
                            type="datetime-local"
                            name="validFrom"
                            value={form.validFrom}
                            onChange={handleChange}
                            className="border rounded-lg w-full p-2"
                            required
                        />
                    </div>
                    <div>
                        <label className="block font-medium">Valid Until</label>
                        <input
                            type="datetime-local"
                            name="validUntil"
                            value={form.validUntil}
                            onChange={handleChange}
                            className="border rounded-lg w-full p-2"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block font-medium">Applicable Categories (comma separated)</label>
                    <input
                        name="applicableCategories"
                        value={form.applicableCategories}
                        onChange={handleChange}
                        className="border rounded-lg w-full p-2"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block font-medium">Usage Limit</label>
                        <input
                            type="number"
                            name="usageLimit"
                            value={form.usageLimit}
                            onChange={handleChange}
                            className="border rounded-lg w-full p-2"
                        />
                    </div>
                    <div>
                        <label className="block font-medium">Usage Per User</label>
                        <input
                            type="number"
                            name="usagePerUser"
                            value={form.usagePerUser}
                            onChange={handleChange}
                            className="border rounded-lg w-full p-2"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                    Create Coupon
                </button>
            </form>
        </div>
    );
};

export default AddCoupon;
