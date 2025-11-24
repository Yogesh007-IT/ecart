import React, { useEffect, useRef, useState } from "react";
import { Cropper } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";

export default function ImageCropper({ imageFile, onApply, onCancel }) {
    const [imageSrc, setImageSrc] = useState(null);
    const cropperRef = useRef(null);

    useEffect(() => {
        if (imageFile) {
            const reader = new FileReader();
            reader.onload = (e) => setImageSrc(e.target.result);
            reader.readAsDataURL(imageFile);
        }
    }, [imageFile]);

    const handleApply = () => {
        if (cropperRef.current) {
            const canvas = cropperRef.current.getCanvas();
            canvas.toBlob((blob) => {
                // Replace original file with cropped file
                const croppedFile = new File([blob], imageFile.name, {
                    type: "image/png",
                });
                onApply(croppedFile);
            }, "image/png");
        }
    };

    if (!imageSrc) return null;

    return (
        <div className="mt-4">
            <Cropper
                ref={cropperRef}
                src={imageSrc}
                style={{ width: "100%", height: "400px" }}
                stencilProps={{
                    // aspectRatio: 1,
                    movable: true,
                    // resizable: false,
                }}
            />
            <div className="mt-2 space-x-2">
                <button
                    type="button"
                    onClick={handleApply}
                    className="bg-green-500 text-white px-3 py-1 rounded"
                >
                    Apply
                </button>
                <button onClick={onCancel} className="bg-gray-300 px-3 py-1 rounded">
                    Cancel
                </button>
            </div>
        </div>
    );
}











