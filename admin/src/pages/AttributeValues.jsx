import { useEffect, useState } from "react";
import api from "../services/api";
import AttributeValueForm from "../components/AttributeValueForm";

export default function AttributeValues() {
    const [values, setValues] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchValues();
    }, []);

    const fetchValues = async () => {
        setLoading(true);
        try {
            const res = await api.get("/attribute-values");
            setValues(res.data);
            setFiltered(res.data); // set both initially
        } catch (err) {
            console.error(err);
            alert("Failed to load attribute values");
        } finally {
            setLoading(false);
        }
    };

    // ✅ Handle search filtering
    useEffect(() => {
        const lower = search.toLowerCase();
        const filteredList = values.filter(
            (item) =>
                item.value.toLowerCase().includes(lower) ||
                item.displayValue.toLowerCase().includes(lower) ||
                (item.colorCode && item.colorCode.toLowerCase().includes(lower))
        );
        setFiltered(filteredList);
    }, [search, values]);

    const handleCreate = async (data) => {
        try {
            await api.post("/attribute-values", data);
            setShowForm(false);
            fetchValues();
        } catch (err) {
            console.error(err);
            alert("Failed to create attribute value");
        }
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/attribute-values/${editing.id}`, data);
            setEditing(null);
            fetchValues();
        } catch (err) {
            console.error(err);
            alert("Failed to update");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this attribute value?")) return;
        try {
            await api.delete(`/attribute-values/${id}`);
            fetchValues();
        } catch (err) {
            console.error(err);
            alert("Failed to delete");
        }
    };

    if (loading) return <div className="p-6">Loading...</div>;

    return (
        <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-3">
                <h1 className="text-2xl font-bold">Attribute Values</h1>

                {/* ✅ Search box */}
                <input
                    type="text"
                    placeholder="Search..."
                    className="border rounded px-3 py-1 w-full md:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                {!showForm && !editing && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                        + Add New
                    </button>
                )}
            </div>

            {showForm && (
                <AttributeValueForm
                    onSubmit={handleCreate}
                    onCancel={() => setShowForm(false)}
                />
            )}

            {editing && (
                <AttributeValueForm
                    initialData={editing}
                    onSubmit={handleUpdate}
                    onCancel={() => setEditing(null)}
                />
            )}

            <table className="w-full border-collapse">
                <thead>
                <tr className="bg-gray-200 text-left">
                    <th className="p-2">ID</th>
                    <th className="p-2">Attribute ID</th>
                    <th className="p-2">Value</th>
                    <th className="p-2">Display Value</th>
                    <th className="p-2">Color</th>
                    <th className="p-2 text-right">Actions</th>
                </tr>
                </thead>
                <tbody>
                {filtered.map((item) => (
                    <tr key={item.id} className="border-b">
                        <td className="p-2">{item.id}</td>
                        <td className="p-2">{item.attributeId}</td>
                        <td className="p-2">{item.value}</td>
                        <td className="p-2">{item.displayValue}</td>
                        <td className="p-2">{item.colorCode || "-"}</td>
                        <td className="p-2 text-right space-x-2">
                            <button
                                onClick={() => setEditing(item)}
                                className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                            >
                                Edit
                            </button>
                            <button
                                onClick={() => handleDelete(item.id)}
                                className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                            >
                                Delete
                            </button>
                        </td>
                    </tr>
                ))}

                {filtered.length === 0 && (
                    <tr>
                        <td colSpan="6" className="p-4 text-center text-gray-500">
                            No results found.
                        </td>
                    </tr>
                )}
                </tbody>
            </table>
        </div>
    );
}
