import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { Button } from "../../components/button";

const RefundsPage = () => {
    const [refunds, setRefunds] = useState([]);

    useEffect(() => {
        fetchRefunds();
    }, []);

    const fetchRefunds = async () => {
        const res = await api.get("/payments?status=refunded");
        setRefunds(res.data.data || []);
    };

    const handleRefund = async (id) => {
        await api.post(`/payments/refunds/${id}`);
        fetchRefunds();
    };

    return (
        <div className="p-6 space-y-4">
            <h1 className="text-2xl font-semibold">Refunds</h1>
            <div className="overflow-x-auto border rounded-lg shadow-sm">
                <table className="min-w-full border-collapse">
                    <thead>
                    <tr className="bg-gray-100 text-left text-sm">
                        <th className="p-3">#</th>
                        <th className="p-3">Transaction</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-center">Action</th>
                    </tr>
                    </thead>
                    <tbody>
                    {refunds.map((r) => (
                        <tr key={r.id} className="border-t">
                            <td className="p-3">{r.id}</td>
                            <td className="p-3">{r.transactionId}</td>
                            <td className="p-3">₹{r.amount}</td>
                            <td className="p-3 capitalize">{r.paymentStatus}</td>
                            <td className="p-3 text-center">
                                <Button size="sm" onClick={() => handleRefund(r.id)}>
                                    Refund Again
                                </Button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RefundsPage;
