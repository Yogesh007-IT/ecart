"use client";

import { useEffect, useState } from "react";
import api from "../services/api";
import VariantAttributeForm from "../components/VariantAttributeForm";
import { Button } from "../components/button";

export default function VariantAttributePage() {
    const [data, setData] = useState([]);
    const [variants, setVariants] = useState([]);
    const [attributeValues, setAttributeValues] = useState([]);
    const [attributes, setAttributes] = useState([]);

    const fetchData = async () => {
        try {
            // 🔗 Fetch all related data
            const [attrLinks, variantsRes, valuesRes, attrsRes] = await Promise.all([
                api.get("/variant-attributes"),
                api.get("/product-variants"),
                api.get("/attribute-values"),
                api.get("/attributes"),
            ]);

            console.log("✅ Full Data Check:", {
                attrLinks: attrLinks.data,
                variants: variantsRes.data,
                attributeValues: valuesRes.data,
                attributes: attrsRes.data,
            });

            setData(attrLinks.data);
            setVariants(variantsRes.data);
            setAttributeValues(valuesRes.data);
            setAttributes(attrsRes.data);
        } catch (err) {
            console.error("❌ Error fetching variant attribute data:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async (id) => {
        await api.delete(`/variant-attributes/${id}`);
        fetchData();
    };

    // 🧩 Helper: Find variant name
    const getVariantName = (id) => {
        const variant = variants.find((v) => v.id === id);
        return variant ? variant.name : `Variant #${id}`;
    };

    // 🧩 Helper: Find attribute & value
    const getAttributeValuePair = (valueId) => {
        const val = attributeValues.find((v) => v.id === valueId);
        if (!val) return { attribute: "Unknown", value: "Unknown" };

        const attr = attributes.find((a) => a.id === val.attributeId);
        return {
            attribute: attr?.displayName || attr?.name || "Unknown Attribute",
            value: val.displayValue || val.name || val.value || "Unknown Value",
        };
    };

    return (
        <div className="p-6 space-y-5">
            <h1 className="text-2xl font-bold mb-3">Variant Attribute Management</h1>
            <VariantAttributeForm onCreated={fetchData} />

            <h2 className="text-lg font-semibold mt-6 mb-2">Existing Links</h2>

            <table className="w-full border-collapse border">
                <thead>
                <tr className="bg-gray-100 text-left">
                    <th className="border p-2">#</th>
                    <th className="border p-2">Variant</th>
                    <th className="border p-2">Attribute</th>
                    <th className="border p-2">Value</th>
                    <th className="border p-2">Actions</th>
                </tr>
                </thead>
                <tbody>
                {data.length > 0 ? (
                    data.map((item, idx) => {
                        const pair = getAttributeValuePair(item.attributeValueId);
                        return (
                            <tr key={item.id}>
                                <td className="border p-2">{idx + 1}</td>
                                <td className="border p-2">{getVariantName(item.variantId)}</td>
                                <td className="border p-2">{pair.attribute}</td>
                                <td className="border p-2">{pair.value}</td>
                                <td className="border p-2">
                                    <Button
                                        variant="destructive"
                                        onClick={() => handleDelete(item.id)}
                                    >
                                        Delete
                                    </Button>
                                </td>
                            </tr>
                        );
                    })
                ) : (
                    <tr>
                        <td colSpan={5} className="text-center text-gray-500 p-4">
                            No variant attribute links found.
                        </td>
                    </tr>
                )}
                </tbody>
            </table>
        </div>
    );
}
