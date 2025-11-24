import express from "express";
import {
    createVariantAttributeValue,
    getAllVariantAttributeValues,
    getByVariantId,
    deleteVariantAttributeValue,
} from "../controllers/variantAttributeValues.controller.js";

const router = express.Router();

// ✅ Create
router.post("/", createVariantAttributeValue);

// ✅ Read all
router.get("/", getAllVariantAttributeValues);

// ✅ Read by variantId
router.get("/variant/:variantId", getByVariantId);

// ✅ Delete
router.delete("/:id", deleteVariantAttributeValue);

export default router;
