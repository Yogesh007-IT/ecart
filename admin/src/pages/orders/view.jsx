import React from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../../services/api"; // your axios instance

const getOrderById = async (id) => {
    const res = await api.get(`/orders/${id}`);
    return res.data;
};

const ViewOrder = () => {
    const [params] = useSearchParams();
    const id = params.get("id");

    const { data, isLoading } = useQuery({
        queryKey: ["order", id],
        queryFn: () => getOrderById(id),
        enabled: !!id,
    });

    if (isLoading) return <div className="p-6">Loading order...</div>;
    if (!data?.length) return <div className="p-6">Order not found</div>;

    const order = data[0];
    const items = order.items || [];
    console.log(order)

    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold mb-4">
                Order #{order.orderNumber}
            </h1>

            {/* --- Order Info --- */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="p-4 border rounded-lg bg-white">
                    <h2 className="font-medium mb-2">Order Info</h2>
                    <p>Status: <b>{order.status}</b></p>
                    <p>Total: ₹{order.totalAmount}</p>
                    <p>Payment Method: <b className="uppercase">{order.paymentMethod}</b></p>
                    <p>User ID: {order.userId}</p>
                    <p>Created: {new Date(order.createdAt).toLocaleString()}</p>
                </div>

                <div className="p-4 border rounded-lg bg-white">
                    <h2 className="font-medium mb-2">Shipping Address</h2>
                    {order.shippingAddress ? (
                        <div className="text-sm">
                            <p><b>{order.shippingAddress.name}</b></p>
                            <p>{order.shippingAddress.email}</p>
                            <p>{order.shippingAddress.phone}</p>
                            <p>
                                {order.shippingAddress.address}, {order.shippingAddress.city},{" "}
                                {order.shippingAddress.state} - {order.shippingAddress.pincode}
                            </p>
                        </div>
                    ) : (
                        <p className="text-gray-500">No shipping address available.</p>
                    )}
                </div>
            </div>

            {/* --- Order Items --- */}
            <h2 className="font-semibold text-lg mb-2">Items</h2>
            <div className="overflow-x-auto border rounded-xl bg-white">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-100">
                    <tr>
                        <th className="p-3 text-left">Product</th>
                        <th className="p-3">Attributes</th>
                        <th className="p-3">Qty</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Total</th>
                    </tr>
                    </thead>
                    <tbody>
                    {items.map((item) => (
                        <tr key={item.id} className="border-b hover:bg-gray-50">
                            <td className="p-3 flex items-center gap-3">
                                <img
                                    src={item.productImage}
                                    alt={item.productName}
                                    className="w-14 h-14 object-cover rounded"
                                />
                                <div>
                                    <p className="font-medium">{item.productName}</p>
                                    <p className="text-xs text-gray-500">
                                        Variant: {item.variantId?.name || "N/A"}
                                    </p>
                                </div>
                            </td>

                            <td className="p-3">
                                {item.selectedAttributes?.map((attr) => (
                                    <div key={attr.attributeId} className="text-xs">
                                        <b>{attr.attribute}:</b> {attr.value}
                                    </div>
                                ))}
                            </td>

                            <td className="p-3 text-center">{item.quantity}</td>
                            <td className="p-3 text-center">₹{item.price}</td>
                            <td className="p-3 text-center font-medium">
                                ₹{item.totalPrice}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ViewOrder;
