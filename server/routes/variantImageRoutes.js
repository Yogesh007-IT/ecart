import { Router } from "express";
import {
    getVariantImages,
    addVariantImages,
    deleteVariantImage,
    setPrimaryImage,
} from "../controllers/variantImageController.js";
import { variantimg } from "../middlewares/variantimg.js";

const router = Router();

router.get("/:variantId", getVariantImages);
router.post("/:variantId", variantimg.array("images"), addVariantImages);
router.put("/:imageId/primary", setPrimaryImage); // ✅ Add this
router.delete("/:id", deleteVariantImage);

export default router;
