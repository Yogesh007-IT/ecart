// routes/productsRoutes.js
import express from "express";
import { upload } from "../middlewares/upload.js";
import {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadProductImages,
    deleteProductImage, setPrimaryImage, // ✅ import this new controller
} from "../controllers/productsController.js";

const router = express.Router();

// ✅ Put this before /:id routes
router.delete("/uploads/products/:filename", deleteProductImage);
router.put("/:id/set-primary/:filename", setPrimaryImage);

// ✅ CRUD routes
router.get("/", getProducts);
router.post("/", createProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);
router.get("/:id", getProductById);

// ✅ Upload product images
router.post("/:id/upload-images", upload.array("images", 5), uploadProductImages);

export default router;
