import React, { useEffect, useState } from "react";
import api from "../../services/api.js";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Search } from "lucide-react";

const statusOptions = [
    "all",
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
    "refunded",
];

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [open, setOpen] = useState(false);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // ✅ Fetch all orders
    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await api.get("/orders");
            const data = res.data.data || [];
            setOrders(data);
            setFiltered(data);
        } catch (err) {
            console.error(err);
            setMessage("❌ Failed to fetch orders");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // ✅ Delete order
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this order?")) return;
        try {
            await api.delete(`/orders/${id}`);
            setOrders((prev) => prev.filter((o) => o.id !== id));
            setFiltered((prev) => prev.filter((o) => o.id !== id));
            setMessage("✅ Order deleted successfully");
        } catch (err) {
            console.error(err);
            setMessage("❌ Failed to delete order");
        }
    };

    // ✅ Update order status
    const updateStatus = async (id, newStatus) => {
        try {
            await api.put(`/orders/${id}/status`, { status: newStatus });
            setOrders((prev) =>
                prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
            );
            setFiltered((prev) =>
                prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
            );
            setMessage("✅ Status updated");
        } catch (err) {
            console.error(err);
            setMessage("❌ Failed to update status");
        }
    };

    // ✅ View order details (Dialog)
    const viewOrder = async (id) => {
        try {
            const res = await api.get(`/orders/${id}`);
            setSelectedOrder(res.data.data);
            setOpen(true);
        } catch (err) {
            console.error(err);
            setMessage("❌ Failed to fetch order details");
        }
    };

    // ✅ Apply filters
    const applyFilters = () => {
        let results = [...orders];
        if (search.trim()) {
            results = results.filter(
                (o) =>
                    o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
                    String(o.userId).includes(search)
            );
        }
        if (status !== "all") results = results.filter((o) => o.status === status);
        if (fromDate)
            results = results.filter(
                (o) => new Date(o.createdAt) >= new Date(fromDate)
            );
        if (toDate)
            results = results.filter((o) => new Date(o.createdAt) <= new Date(toDate));
        setFiltered(results);
    };

    useEffect(() => {
        applyFilters();
    }, [search, status, fromDate, toDate, orders]);

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h1 className="text-2xl font-semibold mb-6">🧾 Orders Management</h1>

            {message && (
                <p className="text-sm mb-4 text-center text-blue-700">{message}</p>
            )}

            {/* 🔍 Filters */}
            <div className="flex flex-wrap items-center gap-3 mb-6 bg-gray-50 p-4 rounded-lg shadow-sm">
                <div className="flex items-center border rounded-md bg-white px-2">
                    <Search className="w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by order # or user ID"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="p-2 outline-none bg-transparent text-sm"
                    />
                </div>

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="border rounded-md p-2 text-sm bg-white"
                >
                    {statusOptions.map((s) => (
                        <option key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                    ))}
                </select>

                <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="border rounded-md p-2 text-sm bg-white"
                />
                <span className="text-gray-500 text-sm">to</span>
                <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="border rounded-md p-2 text-sm bg-white"
                />

                <button
                    onClick={() => {
                        setSearch("");
                        setStatus("all");
                        setFromDate("");
                        setToDate("");
                    }}
                    className="ml-auto bg-gray-200 hover:bg-gray-300 text-sm px-3 py-2 rounded-md"
                >
                    Reset
                </button>
            </div>

            {/* 🧾 Orders Table */}
            {loading ? (
                <p>Loading orders...</p>
            ) : (
                <table className="w-full border border-gray-200 rounded-lg shadow-sm text-sm">
                    <thead className="bg-gray-100">
                    <tr>
                        <th className="p-3 border">Order #</th>
                        <th className="p-3 border">User ID</th>
                        <th className="p-3 border">Status</th>
                        <th className="p-3 border">Total</th>
                        <th className="p-3 border">Payment</th>
                        <th className="p-3 border">Date</th>
                        <th className="p-3 border text-center">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {filtered.length === 0 ? (
                        <tr>
                            <td colSpan="7" className="text-center p-4 text-gray-500">
                                No matching orders found
                            </td>
                        </tr>
                    ) : (
                        filtered.map((order) => (
                            <tr key={order.id} className="hover:bg-gray-50">
                                <td className="p-3 border font-medium">{order.orderNumber}</td>
                                <td className="p-3 border text-center">{order.userId}</td>
                                <td className="p-3 border text-center">
                                    <select
                                        value={order.status}
                                        onChange={(e) =>
                                            updateStatus(order.id, e.target.value)
                                        }
                                        className="border rounded p-1 bg-white"
                                    >
                                        {statusOptions
                                            .filter((s) => s !== "all")
                                            .map((s) => (
                                                <option key={s} value={s}>
                                                    {s}
                                                </option>
                                            ))}
                                    </select>
                                </td>
                                <td className="p-3 border text-center">
                                    ₹{order.totalAmount}
                                </td>
                                <td className="p-3 border text-center uppercase">
                                    {order.paymentMethod}
                                </td>
                                <td className="p-3 border text-center">
                                    {new Date(order.createdAt).toLocaleDateString()}
                                </td>
                                <td className="p-3 border text-center">
                                    <button
                                        onClick={() => viewOrder(order.id)}
                                        className="text-blue-600 hover:underline mr-2"
                                    >
                                        View
                                    </button>
                                    <button
                                        onClick={() => handleDelete(order.id)}
                                        className="text-red-600 hover:underline"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            )}

            {/* 🪟 Dialog Modal */}
            <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
                    <Dialog.Content className="fixed top-[50%] left-[50%] w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-lg p-6 overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-4">
                            <Dialog.Title className="text-lg font-semibold">
                                Order Details
                            </Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="p-1 hover:bg-gray-100 rounded">
                                    <X className="w-5 h-5" />
                                </button>
                            </Dialog.Close>
                        </div>

                        {selectedOrder ? (
                            <div className="space-y-3 text-sm">
                                <p><b>Order #:</b> {selectedOrder.orderNumber}</p>
                                <p><b>Status:</b> {selectedOrder.status}</p>
                                <p><b>Payment Method:</b> {selectedOrder.paymentMethod}</p>
                                <p><b>Total:</b> ₹{selectedOrder.totalAmount}</p>
                                <p>
                                    <b>Customer:</b> {selectedOrder.shippingAddress?.name} (
                                    {selectedOrder.shippingAddress?.phone})
                                </p>
                                <p>
                                    <b>Address:</b> {selectedOrder.shippingAddress?.address},{" "}
                                    {selectedOrder.shippingAddress?.city},{" "}
                                    {selectedOrder.shippingAddress?.state} -{" "}
                                    {selectedOrder.shippingAddress?.pincode}
                                </p>

                                <div className="mt-4">
                                    <h3 className="font-medium mb-2 text-base">🛍 Items</h3>
                                    <ul className="divide-y border-t">
                                        {selectedOrder.items?.map((item, i) => (
                                            <li key={i} className="flex items-center gap-4 py-3">
                                                <img
                                                    src={item.productImage}
                                                    alt={item.productName}
                                                    className="w-14 h-14 object-cover rounded border"
                                                />
                                                <div className="flex-1">
                                                    <p className="font-medium">{item.productName}</p>
                                                    {item.selectedAttributes?.map((attr) => (
                                                        <p key={attr.attributeId} className="text-xs text-gray-600">
                                                            {attr.attribute}: {attr.value}
                                                        </p>
                                                    ))}
                                                    <p className="text-xs text-gray-500">
                                                        Qty: {item.quantity} × ₹{item.price}
                                                    </p>
                                                </div>
                                                <div className="font-medium text-right">
                                                    ₹{item.totalPrice}
                                                </div>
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

export default AdminOrders;
