import express from "express";
import {
    getShippingMethods,
    getShippingMethodById,
    createShippingMethod,
    updateShippingMethod,
    deleteShippingMethod
} from "../controllers/shippingMethodsController.js";

const router = express.Router();

router.get("/", getShippingMethods);
router.get("/:id", getShippingMethodById);
router.post("/", createShippingMethod);
router.put("/:id", updateShippingMethod);
router.delete("/:id", deleteShippingMethod);

export default router;
