import { db } from "../db/sql.js";
import { payments, orders } from "../db/schema.js";
import { eq, desc, ilike } from "drizzle-orm";



export const getPaymentMethods = async (req, res) => {
    try {
        const methods = [
            { id: 1, name: "Credit Card", gateway: "Stripe", enabled: true },
            { id: 2, name: "PayPal", gateway: "PayPal", enabled: true },
            { id: 3, name: "Bank Transfer", gateway: "Manual", enabled: false },
        ];
        res.json({ success: true, data: methods });
    } catch (error) {
        console.error("Error fetching payment methods:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getRefunds = async (req, res) => {
    try {
        // Temporary static response
        const refunds = [
            { id: 1, transactionId: "TX123", amount: 250.0, status: "completed" },
            { id: 2, transactionId: "TX456", amount: 100.0, status: "pending" },
        ];
        res.json({ success: true, data: refunds });
    } catch (error) {
        console.error("Error fetching refunds:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Get all payments
export const getAllPayments = async (req, res) => {
    try {
        const { status = "", method = "", search = "" } = req.query;

        let whereClause = [];

        if (status) whereClause.push(eq(payments.paymentStatus, status));
        if (method) whereClause.push(eq(payments.paymentMethod, method));

        const results = await db.query.payments.findMany({
            where: whereClause.length ? whereClause.reduce((a, b) => and(a, b)) : undefined,
            orderBy: desc(payments.id),
            with: {
                order: true, // if defined in relations
            },
        });

        res.json({ success: true, data: results });
    } catch (error) {
        console.error("Error fetching payments:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Get single payment
export const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;
        const [payment] = await db.select().from(payments).where(eq(payments.id, Number(id)));

        if (!payment) {
            return res.status(404).json({ success: false, message: "Payment not found" });
        }

        res.json({ success: true, data: payment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Create / Record a new payment
export const createPayment = async (req, res) => {
    try {
        const { orderId, paymentMethod, paymentStatus, amount, paymentGateway, paymentDetails, paidAt } = req.body;

        const [newPayment] = await db
            .insert(payments)
            .values({
                orderId,
                paymentMethod,
                paymentStatus,
                amount,
                paymentGateway,
                paymentDetails,
                paidAt: paidAt ? new Date(paidAt) : null,
            })
            .returning();

        res.status(201).json({ success: true, message: "Payment recorded successfully", data: newPayment });
    } catch (error) {
        console.error("Error creating payment:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Update payment status
export const updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentStatus } = req.body;

        const [updated] = await db
            .update(payments)
            .set({
                paymentStatus,
                updatedAt: new Date(),
            })
            .where(eq(payments.id, Number(id)))
            .returning();

        if (!updated)
            return res.status(404).json({ success: false, message: "Payment not found" });

        res.json({ success: true, message: "Payment status updated", data: updated });
    } catch (error) {
        console.error("Error updating payment status:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Payment Reports Summary
export const getPaymentReports = async (req, res) => {
    try {
        const allPayments = await db.select().from(payments);

        if (!allPayments.length) {
            return res.json({
                success: true,
                data: {
                    totalRevenue: 0,
                    totalTransactions: 0,
                    successfulPayments: 0,
                    failedPayments: 0,
                },
            });
        }

        const totalRevenue = allPayments
            .filter(p => p.paymentStatus === "completed")
            .reduce((sum, p) => sum + Number(p.amount), 0);

        const totalTransactions = allPayments.length;

        const successfulPayments = allPayments.filter(
            p => p.paymentStatus === "completed"
        ).length;

        const failedPayments = allPayments.filter(
            p => p.paymentStatus === "failed"
        ).length;

        res.json({
            success: true,
            data: {
                totalRevenue,
                totalTransactions,
                successfulPayments,
                failedPayments,
            },
        });
    } catch (error) {
        console.error("Error generating payment report:", error);
        res.status(500).json({
            success: false,
            message: "Failed to generate payment report",
        });
    }
};
