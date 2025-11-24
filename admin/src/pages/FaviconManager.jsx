import React, { useState, useEffect } from "react";
import api from "../services/api";
import { X, Upload, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "../components/button.jsx";
import ImageCropper from "../components/ImageCropModal.jsx"; // ✅ import cropper

const FaviconManager = () => {
    const [favicons, setFavicons] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [keywords, setKeywords] = useState([]); // ✅ store keywords
    const [keywordInput, setKeywordInput] = useState(""); // ✅ temporary input for adding
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [editing, setEditing] = useState(null);
    const [viewing, setViewing] = useState(null);
    const [showCropper, setShowCropper] = useState(false); // ✅ cropper toggle

    // ✅ Fetch favicons
    const fetchFavicons = async () => {
        try {
            const res = await api.get("/favicons");
            const data = Array.isArray(res.data.data) ? res.data.data : res.data;
            setFavicons(data);
        } catch (err) {
            console.error(err);
            setFavicons([]);
        }
    };

    useEffect(() => {
        fetchFavicons();
    }, []);

    // ✅ Handle file selection
    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            setFile(selected);
            setShowCropper(true); // open cropper
        }
    };

    // ✅ When user applies crop
    const handleApplyCrop = (croppedFile) => {
        setFile(croppedFile);
        setPreview(URL.createObjectURL(croppedFile));
        setShowCropper(false);
    };

    const handleCancelCrop = () => {
        setShowCropper(false);
        setFile(null);
    };

    const removeImage = () => {
        setFile(null);
        setPreview(null);
    };

    // ✅ Add or update favicon
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title) return alert("Title is required!");

        const formData = new FormData();
        formData.append("title", title);
        formData.append("description", description);
        formData.append("keywords", JSON.stringify(keywords)); // ✅ include keywords
        if (file) formData.append("favicon", file);

        try {
            if (editing) {
                await api.put(`/favicons/${editing}`, formData);
                alert("✅ Favicon updated successfully!");
            } else {
                await api.post("/favicons", formData);
                alert("✅ Favicon added successfully!");
            }
            resetForm();
            fetchFavicons();
        } catch (err) {
            console.error(err);
            alert("❌ Error saving favicon");
        }
    };

    const deleteFavicon = async (id) => {
        if (!window.confirm("Are you sure you want to delete this favicon?")) return;
        try {
            await api.delete(`/favicons/${id}`);
            fetchFavicons();
        } catch (err) {
            console.error(err);
        }
    };

    const startEdit = (favicon) => {
        setEditing(favicon.id);
        setTitle(favicon.title);
        setDescription(favicon.description || "");
        setPreview(favicon.faviconUrl);
        setKeywords(favicon.keywords || []); // ✅ load keywords for editing
    };

    const resetForm = () => {
        setEditing(null);
        setTitle("");
        setDescription("");
        setKeywords([]);
        setKeywordInput("");
        setFile(null);
        setPreview(null);
    };

    const hasFavicon = favicons.length > 0;

    return (
        <div className="p-8 max-w-3xl mx-auto bg-white shadow-md rounded-xl">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">
                {editing ? "✏️ Edit Favicon" : "🖼️ Favicon Manager"}
            </h1>

            {/* Upload Form */}
            {(!hasFavicon || editing) && (
                <form onSubmit={handleSubmit} className="space-y-5 mb-8">
                    <input
                        type="text"
                        placeholder="Enter website title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                        required
                    />

                    <textarea
                        placeholder="Enter website description (optional)"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                    />

                    {/* Keywords input */}
                    <div className="flex gap-2 items-center">
                        <input
                            type="text"
                            placeholder="Enter a keyword"
                            value={keywordInput}
                            onChange={(e) => setKeywordInput(e.target.value)}
                            className="border border-gray-300 p-2 rounded-lg flex-1 focus:ring-2 focus:ring-green-500 focus:outline-none"
                        />
                        <Button
                            type="button"
                            onClick={() => {
                                const trimmed = keywordInput.trim();
                                if (trimmed && !keywords.includes(trimmed)) {
                                    setKeywords([...keywords, trimmed]);
                                    setKeywordInput("");
                                }
                            }}
                            className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700"
                        >
                            Add
                        </Button>
                    </div>

                    {/* Display keywords */}
                    <div className="flex flex-wrap gap-2 mt-2">
                        {keywords.map((k, i) => (
                            <span
                                key={i}
                                className="bg-gray-200 px-2 py-1 rounded-full flex items-center gap-1 text-sm"
                            >
                                {k}
                                <X
                                    size={12}
                                    className="cursor-pointer"
                                    onClick={() => setKeywords(keywords.filter(kw => kw !== k))}
                                />
                            </span>
                        ))}
                    </div>

                    <div className="relative border-2 border-dashed border-gray-300 p-6 rounded-xl flex flex-col items-center justify-center text-center hover:bg-gray-50 transition">
                        {!preview ? (
                            <label
                                htmlFor="favicon-upload"
                                className="flex flex-col items-center cursor-pointer"
                            >
                                <Upload className="text-green-500 mb-2" size={36} />
                                <p className="text-gray-600 font-medium">
                                    Click or drag to upload favicon
                                </p>
                                <input
                                    id="favicon-upload"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>
                        ) : (
                            <div className="relative inline-block">
                                <img
                                    src={preview}
                                    alt="Preview"
                                    className="h-24 w-24 object-cover rounded-lg border shadow"
                                />
                                <Button
                                    type="button"
                                    onClick={removeImage}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                >
                                    <X size={14} />
                                </Button>
                            </div>
                        )}
                    </div>

                    {showCropper && (
                        <ImageCropper
                            imageFile={file}
                            onApply={handleApplyCrop}
                            onCancel={handleCancelCrop}
                        />
                    )}

                    <div className="flex items-center gap-3">
                        <Button
                            type="submit"
                            className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 shadow-sm transition"
                        >
                            {editing ? "Update Favicon" : "Upload Favicon"}
                        </Button>
                        {editing && (
                            <Button
                                type="button"
                                onClick={resetForm}
                                className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500 shadow-sm transition"
                            >
                                Cancel
                            </Button>
                        )}
                    </div>
                </form>
            )}

            {/* Display Existing Favicon */}
            {hasFavicon && !editing && (
                <>
                    <h2 className="text-xl font-semibold mb-4 text-gray-800">
                        Current Favicon
                    </h2>
                    <div className="grid gap-4">
                        {favicons.map((f) => (
                            <div
                                key={f.id}
                                className="border border-gray-200 p-4 rounded-lg flex justify-between items-center shadow-sm hover:shadow-md transition"
                            >
                                <div className="flex items-center gap-4">
                                    <img
                                        src={f.faviconUrl}
                                        alt="favicon"
                                        className="h-12 w-12 rounded-lg border"
                                    />
                                    <div>
                                        <h3 className="font-semibold text-gray-900">{f.title}</h3>
                                        <p className="text-sm text-gray-600">{f.description}</p>
                                        {f.keywords?.length > 0 && (
                                            <p className="text-xs text-gray-400 mt-1">
                                                🏷️ {f.keywords.join(", ")}
                                            </p>
                                        )}
                                        <p className="text-xs text-gray-400 mt-1">
                                            📅 Created: {new Date(f.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="space-x-2 flex items-center">
                                    <Button
                                        onClick={() => setViewing(f)}
                                        className="bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 flex items-center gap-1 transition"
                                    >
                                        <Eye size={14} /> View
                                    </Button>
                                    <Button
                                        onClick={() => startEdit(f)}
                                        className="bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 flex items-center gap-1 transition"
                                    >
                                        <Edit size={14} /> Edit
                                    </Button>
                                    <Button
                                        onClick={() => deleteFavicon(f.id)}
                                        className="bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 flex items-center gap-1 transition"
                                    >
                                        <Trash2 size={14} /> Delete
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* 👁️ View Modal */}
            {viewing && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg relative">
                        <Button
                            onClick={() => setViewing(null)}
                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                        >
                            <X size={18} />
                        </Button>
                        <img
                            src={viewing.faviconUrl}
                            alt="View Favicon"
                            className="h-20 w-20 object-cover rounded-lg mx-auto mb-4"
                        />
                        <h3 className="text-lg font-semibold text-center">{viewing.title}</h3>
                        <p className="text-gray-600 text-center mb-2">
                            {viewing.description || "No description provided"}
                        </p>
                        {viewing.keywords?.length > 0 && (
                            <p className="text-xs text-gray-500 text-center mb-1">
                                🏷️ {viewing.keywords.join(", ")}
                            </p>
                        )}
                        <p className="text-xs text-gray-500 text-center">
                            📅 Created: {new Date(viewing.createdAt).toLocaleString()}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FaviconManager;
