import React, { useEffect, useState } from "react";
import api from "../../services/api";

const PaymentReports = () => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const res = await api.get("/payments/reports/summary");
                // ✅ Ensure we have a valid object
                setReport(res.data?.data || {});
            } catch (error) {
                console.error("Failed to fetch payment reports:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReport();
    }, []);

    if (loading) return <p className="p-6">Loading...</p>;

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-semibold">Payment Reports</h1>

            {!report || Object.keys(report).length === 0 ? (
                <p>No report data available.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="border rounded-lg p-4 shadow-sm">
                        <h2 className="text-sm text-gray-500">Total Revenue</h2>
                        <p className="text-xl font-semibold">
                            ₹{report.totalRevenue || 0}
                        </p>
                    </div>

                    <div className="border rounded-lg p-4 shadow-sm">
                        <h2 className="text-sm text-gray-500">Total Transactions</h2>
                        <p className="text-xl font-semibold">
                            {report.totalTransactions || 0}
                        </p>
                    </div>

                    <div className="border rounded-lg p-4 shadow-sm">
                        <h2 className="text-sm text-gray-500">Successful Payments</h2>
                        <p className="text-xl font-semibold">
                            {report.successfulPayments || 0}
                        </p>
                    </div>

                    <div className="border rounded-lg p-4 shadow-sm">
                        <h2 className="text-sm text-gray-500">Failed Payments</h2>
                        <p className="text-xl font-semibold">
                            {report.failedPayments || 0}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentReports;
