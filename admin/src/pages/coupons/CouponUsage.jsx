import React, { useEffect, useState } from "react";
import api from "../../services/api.js";

const CouponUsage = () => {
    const [usage, setUsage] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsage = async () => {
            try {
                const res = await api.get("/coupons/usage");
                setUsage(res.data?.data || []);
            } catch (error) {
                console.error("Failed to fetch coupon usage:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUsage();
    }, []);

    if (loading) return <p className="p-6">Loading...</p>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold mb-4">Coupon Usage</h1>

            <div className="overflow-x-auto border rounded-lg shadow-sm">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-100 text-gray-600">
                    <tr>
                        <th className="p-3 text-left">Coupon</th>
                        <th className="p-3 text-left">User</th>
                        <th className="p-3 text-left">Order ID</th>
                        <th className="p-3 text-left">Discount Amount</th>
                        <th className="p-3 text-left">Used On</th>
                    </tr>
                    </thead>
                    <tbody>
                    {usage.map((item) => (
                        <tr key={item.id} className="border-t hover:bg-gray-50">
                            <td className="p-3">{item.coupon_code}</td>
                            <td className="p-3">{item.user_name}</td>
                            <td className="p-3">{item.order_id}</td>
                            <td className="p-3">₹{item.discount_amount}</td>
                            <td className="p-3">
                                {new Date(item.created_at).toLocaleString()}
                            </td>
                        </tr>
                    ))}
                    {usage.length === 0 && (
                        <tr>
                            <td colSpan={5} className="text-center py-4 text-gray-500">
                                No usage records found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CouponUsage;
