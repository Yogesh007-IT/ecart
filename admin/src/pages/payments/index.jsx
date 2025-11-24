import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/dialog";
import { Button } from "../../components/button";

const PaymentsPage = () => {
    const [payments, setPayments] = useState([]);
    const [filters, setFilters] = useState({ status: "", method: "" });
    const [selectedPayment, setSelectedPayment] = useState(null);

    useEffect(() => {
        fetchPayments();
    }, [filters]);

    const fetchPayments = async () => {
        try {
            const query = new URLSearchParams(filters).toString();
            const res = await api.get(`/payments?${query}`);
            setPayments(res.data.data || []);
        } catch (err) {
            console.error("Failed to fetch payments:", err);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">All Transactions</h1>
                <div className="flex gap-2">
                    <select
                        name="status"
                        value={filters.status}
                        onChange={handleFilterChange}
                        className="border rounded-lg px-3 py-2"
                    >
                        <option value="">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="failed">Failed</option>
                        <option value="refunded">Refunded</option>
                    </select>
                    <select
                        name="method"
                        value={filters.method}
                        onChange={handleFilterChange}
                        className="border rounded-lg px-3 py-2"
                    >
                        <option value="">All Methods</option>
                        <option value="credit_card">Credit Card</option>
                        <option value="debit_card">Debit Card</option>
                        <option value="upi">UPI</option>
                        <option value="wallet">Wallet</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="cod">Cash on Delivery</option>
                    </select>
                    <Button onClick={fetchPayments}>Refresh</Button>
                </div>
            </div>

            {/* Payments Table */}
            <div className="overflow-x-auto border rounded-lg shadow-sm">
                <table className="min-w-full border-collapse">
                    <thead>
                    <tr className="bg-gray-100 text-left text-sm">
                        <th className="p-3">#</th>
                        <th className="p-3">Transaction ID</th>
                        <th className="p-3">Order ID</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Method</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Paid At</th>
                        <th className="p-3 text-center">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {payments.length > 0 ? (
                        payments.map((p) => (
                            <tr key={p.id} className="border-t hover:bg-gray-50">
                                <td className="p-3">{p.id}</td>
                                <td className="p-3">{p.transactionId || "—"}</td>
                                <td className="p-3">{p.orderId}</td>
                                <td className="p-3 font-medium">₹{Number(p.amount).toFixed(2)}</td>
                                <td className="p-3 capitalize">{p.paymentMethod}</td>
                                <td className="p-3">
                    <span
                        className={`px-2 py-1 text-xs rounded-full ${
                            p.paymentStatus === "completed"
                                ? "bg-green-100 text-green-700"
                                : p.paymentStatus === "pending"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : p.paymentStatus === "failed"
                                        ? "bg-red-100 text-red-700"
                                        : "bg-gray-100 text-gray-700"
                        }`}
                    >
                      {p.paymentStatus}
                    </span>
                                </td>
                                <td className="p-3 text-sm text-gray-500">
                                    {p.paidAt ? new Date(p.paidAt).toLocaleString() : "—"}
                                </td>
                                <td className="p-3 text-center">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setSelectedPayment(p)}
                                    >
                                        View
                                    </Button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={8} className="p-4 text-center text-gray-500">
                                No payments found
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            {/* View Payment Dialog */}
            <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Payment Details</DialogTitle>
                    </DialogHeader>
                    {selectedPayment && (
                        <div className="space-y-2 text-sm">
                            <p><strong>Transaction ID:</strong> {selectedPayment.transactionId || "—"}</p>
                            <p><strong>Order ID:</strong> {selectedPayment.orderId}</p>
                            <p><strong>Amount:</strong> ₹{selectedPayment.amount}</p>
                            <p><strong>Method:</strong> {selectedPayment.paymentMethod}</p>
                            <p><strong>Status:</strong> {selectedPayment.paymentStatus}</p>
                            <p><strong>Gateway:</strong> {selectedPayment.paymentGateway || "—"}</p>
                            <p><strong>Paid At:</strong> {selectedPayment.paidAt ? new Date(selectedPayment.paidAt).toLocaleString() : "—"}</p>
                            <p><strong>Created At:</strong> {new Date(selectedPayment.createdAt).toLocaleString()}</p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default PaymentsPage;
