import React, { useEffect, useState } from "react";
import api from "../services/api";
import SlideForm from "../components/SlideForm";

const SlidePage = () => {
    const [slides, setSlides] = useState([]);
    const [editingSlide, setEditingSlide] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const loadSlides = async () => {
        try {
            const res = await api.get("/slides");
            setSlides(res.data);
        } catch (err) {
            console.error(err);
            alert("Failed to load slides");
        }
    };

    useEffect(() => {
        loadSlides();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this slide?")) return;
        try {
            await api.delete(`/slides/${id}`);
            alert("Slide deleted");
            loadSlides();
        } catch (err) {
            console.error(err);
            alert("Delete failed");
        }
    };

    const openForm = (slide = null) => {
        setEditingSlide(slide);
        setShowForm(true);
    };

    const closeForm = () => {
        setEditingSlide(null);
        setShowForm(false);
    };

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Hero Carousel</h1>

            <button
                onClick={() => openForm()}
                className="mb-6 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
                Add New Slide
            </button>

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 bg-black/100  bg-opacity-50 flex items-center justify-center z-50">
                    <SlideForm onFinish={loadSlides} slide={editingSlide} onClose={closeForm} />
                </div>
            )}

            <h2 className="text-2xl font-semibold mt-8 mb-4">Existing Slides</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {slides.map((slide) => (
                    <div
                        key={slide.id}
                        className="border rounded p-4 shadow-sm flex flex-col gap-2 bg-white"
                    >
                        <h3 className="font-bold">{slide.title}</h3>
                        <p>{slide.subtitle}</p>
                        {slide.type === "image" ? (
                            <img
                                src={slide.media_url}
                                alt={slide.title}
                                className="w-full h-48 object-cover rounded"
                            />
                        ) : (
                            <video
                                src={slide.media_url}
                                className="w-full h-48 object-cover rounded"
                                controls
                            />
                        )}
                        <div className="flex gap-2 mt-2">
                            <button
                                onClick={() => openForm(slide)}
                                className="px-3 py-1 bg-green-400 text-white rounded hover:bg-green-500"
                            >
                                Edit
                            </button>
                            <button
                                onClick={() => handleDelete(slide.id)}
                                className="px-3 py-1 bg-red-400 text-white rounded hover:bg-red-500"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SlidePage;
