import React from "react";
import { Link } from "react-router-dom";

export default function ShippingDashboard() {
    const menu = [
        {
            title: "Shipping Methods",
            desc: "Configure available delivery options and base pricing.",
            link: "/cms/shipping/methods",
            icon: "🚚",
        },
        {
            title: "Shipments",
            desc: "View and manage all order shipments.",
            link: "/cms/shipping/shipments",
            icon: "📦",
        },
    ];

    return (
        <div className="p-8 space-y-6">
            <h1 className="text-3xl font-semibold mb-4">Shipping Management</h1>
            <div className="grid md:grid-cols-2 gap-6">
                {menu.map((item) => (
                    <Link
                        key={item.title}
                        to={item.link}
                        className="p-6 bg-white shadow rounded-lg border hover:shadow-md transition"
                    >
                        <div className="flex items-center space-x-4">
                            <div className="text-3xl">{item.icon}</div>
                            <div>
                                <h2 className="text-xl font-semibold">{item.title}</h2>
                                <p className="text-gray-500 text-sm">{item.desc}</p>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
