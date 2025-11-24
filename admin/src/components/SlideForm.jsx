import React, { useState, useEffect } from "react";
import { FaUpload } from "react-icons/fa"; // upload icon
import api from "../services/api";

const SlideForm = ({ onFinish, slide, onClose }) => {
    const [title, setTitle] = useState(slide?.title || "");
    const [subtitle, setSubtitle] = useState(slide?.subtitle || "");
    const [type, setType] = useState(slide?.type || "image");
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(slide?.media_url || null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (file) {
            const objectUrl = URL.createObjectURL(file);
            setPreview(objectUrl);
            return () => URL.revokeObjectURL(objectUrl);
        }
    }, [file]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("subtitle", subtitle);
            formData.append("type", type);
            if (file) formData.append("media", file);

            if (slide?.id) {
                await api.put(`/slides/${slide.id}`, formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                alert("Slide updated");
            } else {
                await api.post("/slides", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                alert("Slide created");
            }

            onFinish();
            onClose(); // close the dialog
        } catch (err) {
            console.error(err);
            alert("Upload failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 p-4 border rounded shadow-md bg-white w-full max-w-md mx-auto"
        >
            <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="border p-2 rounded w-full"
            />
            <input
                type="text"
                placeholder="Subtitle"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                required
                className="border p-2 rounded w-full"
            />
            <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="border p-2 rounded w-full"
            >
                <option value="image">Image</option>
                <option value="video">Video</option>
            </select>

            {/* File upload */}
            <label className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-gray-100">
                <FaUpload />
                <span>{file ? file.name : "Choose a file"}</span>
                <input
                    type="file"
                    accept={type === "image" ? "image/*" : "video/*"}
                    onChange={(e) => setFile(e.target.files[0])}
                    className="hidden"
                />
            </label>

            {/* Preview */}
            {preview && type === "image" && (
                <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded" />
            )}
            {preview && type === "video" && (
                <video src={preview} className="w-full h-48 object-cover rounded" controls />
            )}

            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {loading ? "Uploading..." : slide ? "Update Slide" : "Add Slide"}
                </button>
            </div>
        </form>
    );
};

export default SlideForm;
