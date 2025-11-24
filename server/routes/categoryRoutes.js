import { Router } from "express";
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    uploadCategoryImage,
} from "../controllers/categoryController.js";
import { uploadCategory } from "../middlewares/uploadCategory.js";

const router = Router();

router.get("/", getCategories);
router.post("/", createCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

// ✅ Upload image endpoint
router.post("/upload", uploadCategory.single("image"), uploadCategoryImage);

export default router;
