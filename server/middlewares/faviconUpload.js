import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure upload directory exists
const uploadDir = "uploads/favicons";
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(
            file.originalname
        )}`;
        cb(null, uniqueName);
    },
});

// Validate file type
const fileFilter = (req, file, cb) => {
    const allowed = ["image/x-icon", "image/png", "image/jpeg", "image/webp"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only ICO, PNG, JPG, and WEBP formats are allowed"), false);
};

// Export multer instance
export const faviconUpload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 2 * 1024 * 5024 }, // 2MB limit
});
