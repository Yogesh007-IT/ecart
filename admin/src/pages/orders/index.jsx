import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../services/api";
import { Button } from "../../components/button";
import { Select, SelectTrigger, SelectContent, SelectItem } from "../../components/select";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    processing: "bg-purple-100 text-purple-800",
    shipped: "bg-orange-100 text-orange-800",
    delivered: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-700",
    refunded: "bg-gray-200 text-gray-700",
};

const OrderList = () => {
    const queryClient = useQueryClient();
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [open, setOpen] = useState(false);

    // Fetch all orders
    const { data: orders = [], isLoading } = useQuery({
        queryKey: ["orders"],
        queryFn: async () => {
            const res = await api.get("/orders");
            return res.data.orders || [];
        },
    });

    // Update order status
    const updateStatusMutation = useMutation({
        mutationFn: async ({ id, status }) => await api.put(`/orders/${id}`, { status }),
        onSuccess: () => queryClient.invalidateQueries(["orders"]),
    });

    // Delete order
    const deleteMutation = useMutation({
        mutationFn: async (id) => await api.delete(`/orders/${id}`),
        onSuccess: () => queryClient.invalidateQueries(["orders"]),
    });

    // View order in modal
    const viewOrder = async (id) => {
        try {
            const res = await api.get(`/orders/${id}`);
            setSelectedOrder(res.data.order);
            setOpen(true);
        } catch (err) {
            console.error(err);
            alert("Failed to fetch order details");
        }
    };

    if (isLoading) return <div>Loading orders...</div>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold mb-4">Order Management</h1>

            <div className="overflow-x-auto border rounded-xl shadow-sm">
                <table className="min-w-full text-sm text-left">
                    <thead className="bg-gray-100 text-gray-700">
                    <tr>
                        <th className="p-3">Order #</th>
                        <th className="p-3">User ID</th>
                        <th className="p-3">Total</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Created</th>
                        <th className="p-3">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {orders.map((order) => (
                        <tr key={order.id} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-medium">{order.orderNumber}</td>
                            <td className="p-3">{order.userId}</td>
                            <td className="p-3">₹{order.totalAmount}</td>
                            <td className="p-3">
                  <span className={`px-2 py-1 rounded-md text-xs font-semibold ${statusColors[order.status]}`}>
                    {order.status}
                  </span>
                            </td>
                            <td className="p-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                            <td className="p-3 flex gap-2">
                                {/* Update Status */}
                                <Select
                                    onValueChange={(value) => updateStatusMutation.mutate({ id: order.id, status: value })}
                                    defaultValue={order.status}
                                >
                                    <SelectTrigger className="w-[120px]">
                                        <span>Update</span>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.keys(statusColors).map((s) => (
                                            <SelectItem key={s} value={s}>
                                                {s}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                {/* Delete Order */}
                                <Button
                                    variant="destructive"
                                    onClick={() => {
                                        if (window.confirm("Are you sure you want to delete this order?")) {
                                            deleteMutation.mutate(order.id);
                                        }
                                    }}
                                    className="text-xs"
                                >
                                    Delete
                                </Button>

                                {/* View Order */}
                                <Button
                                    variant="outline"
                                    onClick={() => viewOrder(order.id)}
                                    className="text-xs"
                                >
                                    View
                                </Button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Modal for viewing order details */}
            <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
                    <Dialog.Content className="fixed top-[50%] left-[50%] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-lg p-6">
                        <div className="flex justify-between items-center mb-4">
                            <Dialog.Title className="text-lg font-semibold">Order Details</Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="p-1 hover:bg-gray-100 rounded">
                                    <X className="w-5 h-5" />
                                </button>
                            </Dialog.Close>
                        </div>

                        {selectedOrder ? (
                            <div className="space-y-2 text-sm">
                                <p><strong>Order #:</strong> {selectedOrder.orderNumber}</p>
                                <p><strong>Status:</strong> {selectedOrder.status}</p>
                                <p><strong>Total:</strong> ₹{selectedOrder.totalAmount}</p>
                                <p><strong>Customer:</strong> {selectedOrder.shippingAddress?.fullName}</p>
                                <p><strong>Address:</strong> {selectedOrder.shippingAddress?.addressLine1}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}, {selectedOrder.shippingAddress?.postalCode}</p>

                                <div className="mt-4">
                                    <h3 className="font-medium mb-2">Items:</h3>
                                    <ul className="space-y-1 border-t pt-2">
                                        {selectedOrder.items?.map((item) => (
                                            <li key={item.id} className="flex justify-between text-sm border-b py-1">
                                                <span>{item.productName} — Qty: {item.quantity}</span>
                                                <span>₹{item.totalPrice}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ) : (
                            <p>Loading details...</p>
                        )}
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </div>
    );
};

export default OrderList;
