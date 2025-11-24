import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { Switch } from "../../components/switch";
import { Button } from "../../components/button";

const PaymentMethods = () => {
    const [methods, setMethods] = useState([]);

    useEffect(() => {
        api
            .get("/payments/methods")
            .then((res) => setMethods(res.data.data || []))
            .catch((err) => console.error("Failed to load payment methods:", err));
    }, []);

    return (
        <div className="p-6 space-y-4">
            <h1 className="text-2xl font-semibold">Payment Methods</h1>
            <div className="grid gap-4">
                {methods.map((m, index) => (
                    <div
                        key={m.id || m.code || index} // ✅ fallback keys to prevent warnings
                        className="flex justify-between items-center border rounded-lg p-4 shadow-sm"
                    >
                        <div>
                            <h2 className="font-medium">{m.name}</h2>
                            <p className="text-sm text-gray-500">{m.code}</p>
                        </div>
                        <Switch checked={m.enabled} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PaymentMethods;
