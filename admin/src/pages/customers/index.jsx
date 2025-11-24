import React, { useEffect, useState } from "react";
import api from "../../services/api.js";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/dialog";
import { Button } from "../../components/button";

const CustomersPage = () => {
    const [customers, setCustomers] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await api.get("/customers");
            setCustomers(res.data.data || []);
        } catch (error) {
            console.error("Failed to fetch customers:", error);
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-semibold">Customers List</h1>
            </div>

            <div className="overflow-x-auto border rounded-lg shadow-sm">
                <table className="min-w-full border-collapse bg-white">
                    <thead className="bg-gray-100 text-left">
                    <tr>
                        <th className="p-3 border-b">#</th>
                        <th className="p-3 border-b">Profile</th>
                        <th className="p-3 border-b">Name</th>
                        <th className="p-3 border-b">Username</th>
                        <th className="p-3 border-b">Email</th>
                        <th className="p-3 border-b">Status</th>
                        <th className="p-3 border-b">Created At</th>
                        <th className="p-3 border-b text-center">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {customers.length > 0 ? (
                        customers.map((cust, index) => (
                            <tr
                                key={cust.id}
                                className="hover:bg-gray-50 transition"
                            >
                                <td className="p-3 border-b">{index + 1}</td>
                                <td className="p-3 border-b">
                                    <img
                                        src={cust.profileImageUrl || "/default-avatar.png"}
                                        alt={cust.username}
                                        className="w-10 h-10 rounded-full object-cover"
                                    />
                                </td>
                                <td className="p-3 border-b">
                                    {cust.firstName} {cust.lastName}
                                </td>
                                <td className="p-3 border-b">{cust.username}</td>
                                <td className="p-3 border-b">{cust.email}</td>
                                <td className="p-3 border-b">
                                        <span
                                            className={`px-2 py-1 text-xs rounded-full ${
                                                cust.status === "active"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-gray-200 text-gray-600"
                                            }`}
                                        >
                                            {cust.status}
                                        </span>
                                </td>
                                <td className="p-3 border-b">
                                    {new Date(cust.createdAt).toLocaleString()}
                                </td>
                                <td className="p-3 border-b text-center">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSelectedCustomer(cust)}
                                    >
                                        View
                                    </Button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td
                                colSpan="8"
                                className="p-4 text-center text-gray-500"
                            >
                                No customers found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            {/* View Customer Dialog */}
            <Dialog open={!!selectedCustomer} onOpenChange={() => setSelectedCustomer(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Customer Details</DialogTitle>
                    </DialogHeader>
                    {selectedCustomer && (
                        <div className="space-y-2">
                            <p>
                                <strong>Name:</strong> {selectedCustomer.firstName}{" "}
                                {selectedCustomer.lastName}
                            </p>
                            <p>
                                <strong>Username:</strong> {selectedCustomer.username}
                            </p>
                            <p>
                                <strong>Email:</strong> {selectedCustomer.email}
                            </p>
                            <p>
                                <strong>Status:</strong> {selectedCustomer.status}
                            </p>
                            <p>
                                <strong>Created At:</strong>{" "}
                                {new Date(selectedCustomer.createdAt).toLocaleString()}
                            </p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default CustomersPage;
