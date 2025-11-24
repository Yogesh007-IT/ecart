import express from "express";
import {
    getAllPayments,
    getPaymentById,
    createPayment,
    updatePaymentStatus,
    getPaymentReports,
    getPaymentMethods,
    getRefunds
} from "../controllers/paymentsController.js";

const router = express.Router();

// ⚠️ Put specific routes ABOVE :id to prevent conflicts
router.get("/methods", getPaymentMethods);
router.get("/refunds", getRefunds);
router.get("/reports/summary", getPaymentReports);

router.get("/", getAllPayments);
router.get("/:id", getPaymentById);
router.post("/", createPayment);
router.put("/:id/status", updatePaymentStatus);

export default router;
