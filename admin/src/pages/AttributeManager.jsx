import React, { useState, useEffect } from "react";
import AttributeForm from "../components/AttributeForm.jsx";
import AttributeList from "../components/AttributeList.jsx";
import api from "../services/api.js";

function AttributeManager() {
    const [attributes, setAttributes] = useState([]);
    const [editAttribute, setEditAttribute] = useState(null);

    // Fetch attributes
    const fetchAttributes = async () => {
        try {
            const { data } = await api.get("/attributes");
            setAttributes(data);
        } catch (err) {
            console.error("Error fetching attributes:", err);
        }
    };

    useEffect(() => {
        fetchAttributes();
    }, []);

    // Add
    const addAttribute = async (formData) => {
        try {
            await api.post("/attributes", formData);
            fetchAttributes();
        } catch (err) {
            console.error("Error adding attribute:", err);
        }
    };

    // Update
    const updateAttribute = async (id, formData) => {
        try {
            await api.put(`/attributes/${id}`, formData);
            setEditAttribute(null);
            fetchAttributes();
        } catch (err) {
            console.error("Error updating attribute:", err);
        }
    };

    // Delete
    const deleteAttribute = async (id) => {
        try {
            await api.delete(`/attributes/${id}`);
            setAttributes((prev) => prev.filter((attr) => attr.id !== id));
        } catch (err) {
            console.error("Error deleting attribute:", err);
        }
    };

    return (
        <div className="max-w-3xl mx-auto p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-700">
                🏷️ Manage Attributes
            </h2>

            <AttributeForm
                addAttribute={addAttribute}
                updateAttribute={updateAttribute}
                editAttribute={editAttribute}
            />

            <AttributeList
                attributes={attributes}
                setEditAttribute={setEditAttribute}
                deleteAttribute={deleteAttribute}
            />
        </div>
    );
}

export default AttributeManager;
