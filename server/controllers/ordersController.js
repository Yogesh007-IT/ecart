import { db } from "../db/sql.js";
import { orders, orderItems, products } from "../db/schema.js";
import { eq, inArray } from "drizzle-orm";

// ✅ Create Order
export const createOrder = async (req, res) => {
    try {
        const { userId, status, items, shippingAddress, billingAddress, paymentMethod } = req.body;

        if (!userId || !items?.length) {
            return res.status(400).json({ success: false, message: "Missing order data" });
        }

        // ✅ Validate product IDs
        const productIds = items.map(i => i.productId);
        const existingProducts = await db
            .select({ id: products.id })
            .from(products)
            .where(inArray(products.id, productIds));

        const existingIds = existingProducts.map(p => p.id);
        const missingProducts = productIds.filter(id => !existingIds.includes(id));
        if (missingProducts.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product IDs",
                missingProducts,
            });
        }

        // ✅ Calculate totals
        const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const taxAmount = 0;
        const shippingAmount = 0;
        const discountAmount = 0;
        const totalAmount = subtotal + taxAmount + shippingAmount - discountAmount;

        const orderNumber = `ORD-${Date.now()}`;

        // ✅ Insert order
        const [newOrder] = await db
            .insert(orders)
            .values({
                orderNumber,
                userId,
                status: status || "pending",
                subtotal,
                taxAmount,
                shippingAmount,
                discountAmount,
                totalAmount,
                shippingAddress,
                billingAddress,
                paymentMethod,
            })
            .returning();

        // ✅ Insert order items with full variantData
        const orderItemsData = items.map(item => ({
            orderId: newOrder.id,
            productId: item.productId,
            variantData: item.variantData || null, // <- use variantData from frontend
            productName: item.productName || item.product?.name || "",
            productImage: item.productImage || item.product?.image || null,
            quantity: item.quantity,
            price: item.price,
            totalPrice: item.price * item.quantity,
        }));

        await db.insert(orderItems).values(orderItemsData);

        res.status(201).json({
            success: true,
            message: "Order created successfully",
            order: { ...newOrder, items: orderItemsData },
        });
    } catch (error) {
        console.error("❌ Error creating order:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Get All Orders
export const getAllOrders = async (req, res) => {
    try {
        // 🧩 Fetch all orders with their items in one query
        const results = await db
            .select({
                orderId: orders.id,
                orderNumber: orders.orderNumber,
                userId: orders.userId,
                status: orders.status,
                subtotal: orders.subtotal,
                taxAmount: orders.taxAmount,
                shippingAmount: orders.shippingAmount,
                discountAmount: orders.discountAmount,
                totalAmount: orders.totalAmount,
                shippingAddress: orders.shippingAddress,
                billingAddress: orders.billingAddress,
                paymentMethod: orders.paymentMethod,
                createdAt: orders.createdAt,
                updatedAt: orders.updatedAt,

                itemId: orderItems.id,
                productId: orderItems.productId,
                productName: orderItems.productName,
                productImage: orderItems.productImage,
                variantData: orderItems.variantData,
                quantity: orderItems.quantity,
                price: orderItems.price,
                totalPrice: orderItems.totalPrice,
            })
            .from(orders)
            .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
            .orderBy(orders.createdAt);

        // 🧮 Group items under each order
        const groupedOrders = results.reduce((acc, row) => {
            const orderId = row.orderId;
            if (!acc[orderId]) {
                acc[orderId] = {
                    id: orderId,
                    orderNumber: row.orderNumber,
                    userId: row.userId,
                    status: row.status,
                    subtotal: row.subtotal,
                    taxAmount: row.taxAmount,
                    shippingAmount: row.shippingAmount,
                    discountAmount: row.discountAmount,
                    totalAmount: row.totalAmount,
                    shippingAddress: row.shippingAddress,
                    billingAddress: row.billingAddress,
                    paymentMethod: row.paymentMethod,
                    createdAt: row.createdAt,
                    updatedAt: row.updatedAt,
                    items: [],
                };
            }

            if (row.itemId) {
                acc[orderId].items.push({
                    id: row.itemId,
                    productId: row.productId,
                    productName: row.productName,
                    productImage: row.productImage,
                    variantData: row.variantData,
                    quantity: row.quantity,
                    price: row.price,
                    totalPrice: row.totalPrice,
                });
            }

            return acc;
        }, {});

        res.json({
            success: true,
            data: Object.values(groupedOrders),
        });
    } catch (error) {
        console.error("❌ Error fetching orders with items:", error);
        res.status(500).json({ success: false, message: "Failed to fetch orders" });
    }
};

// ✅ Get Order by ID
export const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        const results = await db
            .select({
                orderId: orders.id,
                orderNumber: orders.orderNumber,
                userId: orders.userId,
                status: orders.status,
                paymentMethod: orders.paymentMethod,
                subtotal: orders.subtotal,
                totalAmount: orders.totalAmount,
                shippingAddress: orders.shippingAddress,
                billingAddress: orders.billingAddress,
                createdAt: orders.createdAt,

                itemId: orderItems.id,
                productId: orderItems.productId,
                productName: orderItems.productName,
                productImage: orderItems.productImage,
                variantData: orderItems.variantData,
                quantity: orderItems.quantity,
                price: orderItems.price,
                totalPrice: orderItems.totalPrice,
            })
            .from(orders)
            .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
            .where(eq(orders.id, Number(id)));

        if (!results.length) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        const order = {
            id: results[0].orderId,
            orderNumber: results[0].orderNumber,
            userId: results[0].userId,
            status: results[0].status,
            paymentMethod: results[0].paymentMethod,
            subtotal: results[0].subtotal,
            totalAmount: results[0].totalAmount,
            shippingAddress: results[0].shippingAddress,
            billingAddress: results[0].billingAddress,
            createdAt: results[0].createdAt,
            items: results
                .filter(r => r.itemId)
                .map(r => ({
                    id: r.itemId,
                    productId: r.productId,
                    productName: r.productName,
                    productImage: r.productImage,
                    variantData: r.variantData,
                    quantity: r.quantity,
                    price: r.price,
                    totalPrice: r.totalPrice,
                })),
        };

        res.json({ success: true, data: order });
    } catch (error) {
        console.error("❌ Error fetching order:", error);
        res.status(500).json({ success: false, message: "Failed to fetch order" });
    }
};

// ✅ Update Order Status
export const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminNote } = req.body;

        const [updated] = await db
            .update(orders)
            .set({
                status,
                adminNote,
                updatedAt: new Date(),
            })
            .where(eq(orders.id, Number(id)))
            .returning();

        if (!updated) return res.status(404).json({ success: false, message: "Order not found" });

        res.json({ success: true, message: "Order status updated", data: updated });
    } catch (error) {
        console.error("❌ Error updating order:", error);
        res.status(500).json({ success: false, message: "Error updating order", error: error.message });
    }
};

// ✅ Delete Order
export const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        await db.delete(orders).where(eq(orders.id, Number(id)));
        res.json({ success: true, message: "Order deleted successfully" });
    } catch (error) {
        console.error("❌ Error deleting order:", error);
        res.status(500).json({ success: false, message: "Error deleting order", error: error.message });
    }
};
