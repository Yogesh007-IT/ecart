import express from "express";
import { createProductVariant, getProductVariants, getVariantById, updateProductVariant, deleteProductVariant } from "../controllers/productVariantController.js";
import { variantimg } from "../middlewares/variantimg.js";

const router = express.Router();

// ✅ Use array("images") for multiple images
router.post("/", variantimg.array("images"), createProductVariant);

router.get("/", getProductVariants);
router.get("/:id", getVariantById);
router.put("/:id", variantimg.array("images"), updateProductVariant);
router.delete("/:id", deleteProductVariant);

export default router;
