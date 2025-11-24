import React, { useEffect, useState } from "react";
import api from "../../services/api.js";
import { Link } from "react-router-dom";

const CouponsList = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCoupons = async () => {
        try {
            const res = await api.get("/coupons");
            setCoupons(res.data?.data || []);
        } catch (err) {
            console.error("Failed to fetch coupons:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    if (loading) return <p className="p-6">Loading...</p>;

    return (
        <div className="p-6 space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-semibold">All Coupons</h1>
                <Link
                    to="/cms/coupons/add"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    + Add Coupon
                </Link>
            </div>

            <div className="overflow-x-auto border rounded-lg shadow-sm">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-100 text-gray-600">
                    <tr>
                        <th className="p-3 text-left">Code</th>
                        <th className="p-3 text-left">Type</th>
                        <th className="p-3 text-left">Value</th>
                        <th className="p-3 text-left">Usage</th>
                        <th className="p-3 text-left">Validity</th>
                        <th className="p-3 text-left">Categories</th>
                        <th className="p-3 text-left">Status</th>
                    </tr>
                    </thead>
                    <tbody>
                    {coupons.map((coupon) => (
                        <tr key={coupon.id} className="border-t hover:bg-gray-50">
                            <td className="p-3 font-medium">{coupon.code}</td>
                            <td className="p-3 capitalize">{coupon.discountType}</td>
                            <td className="p-3">
                                {coupon.discountType === "percentage"
                                    ? `${coupon.discountValue}%`
                                    : `₹${coupon.discountValue}`}
                            </td>
                            <td className="p-3">
                                {coupon.usedCount}/{coupon.usageLimit || "∞"}
                            </td>
                            <td className="p-3">
                                {new Date(coupon.validFrom).toLocaleDateString()} -{" "}
                                {new Date(coupon.validUntil).toLocaleDateString()}
                            </td>
                            <td className="p-3">
                                {coupon.applicableCategories?.join(", ") || "All"}
                            </td>
                            <td className="p-3">
                  <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          coupon.isActive
                              ? "bg-green-100 text-green-600"
                              : "bg-red-100 text-red-600"
                      }`}
                  >
                    {coupon.isActive ? "Active" : "Expired"}
                  </span>
                            </td>
                        </tr>
                    ))}
                    {coupons.length === 0 && (
                        <tr>
                            <td colSpan={7} className="text-center py-4 text-gray-500">
                                No coupons found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CouponsList;
