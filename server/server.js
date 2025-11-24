import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import rolesRoutes from "./routes/rolesRoutes.js";
import { testDbConnection } from "./db/sql.js";
import os from "os";
import {errorHandler} from "./middlewares/errorHandler.js";
import installRoutes from "./routes/installRoutes.js";
import productsRoutes from "./routes/productsRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import brandRoutes from "./routes/brandRoutes.js";
import attributesRoutes from "./routes/attributesRoutes.js";
import productVariantRoutes from "./routes/productVariantRoutes.js";
import ordersRoutes from "./routes/ordersRoutes.js";
import customersRoutes from "./routes/customersRoutes.js";
import paymentsRoutes from "./routes/paymentsRoutes.js";
import couponsRoutes from "./routes/couponsRoutes.js";
import shippingMethodsRoutes from "./routes/shippingMethodsRoutes.js";
import shipmentsRoutes from "./routes/shipmentsRoutes.js";
import reviewsRoutes from "./routes/reviewsRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import attributeValueRoutes from "./routes/attributeValueRoutes.js";
import variantAttributeRoutes from "./routes/variantAttributeValues.routes.js";
import variantImageRoutes from "./routes/variantImageRoutes.js";
import heroSlideRoutes from "./routes/heroSlideRoutes.js";
import faviconRoutes from "./routes/faviconRoutes.js";

dotenv.config();

const app = express();

// ================== MIDDLEWARES ==================
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// ✅ CORS setup
app.use(
    cors({
        origin: [
            "http://localhost:3000", // for Next.js frontend
            "http://localhost:5173", // for Vite frontend
        ],
        credentials: true,
    }),
);
app.use('/uploads', express.static('uploads'));

// ================== API ROUTES ==================

app.use("/api", installRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/roles", rolesRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/attributes", attributesRoutes);
app.use("/api/product-variants", productVariantRoutes);
app.use("/api/variant-images", variantImageRoutes);
// app.use("/api/variant-attributes", variantAttributeRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/customers", customersRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/coupons", couponsRoutes);
app.use("/api/cart", cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use("/api/attribute-values", attributeValueRoutes);
app.use("/api/shipping/methods", shippingMethodsRoutes);
app.use("/api/shipping/shipments", shipmentsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use("/api/slides", heroSlideRoutes);
app.use("/api/favicons", faviconRoutes);

app.post("/api/testDatabaseDetails", async (req, res) => {
    try {
        console.log("Received:", req.body);

        // Example response
        res.json({ success: true, message: "Database test endpoint works!" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ================== ROOT CHECK ==================
app.get("/", (req, res) => res.send("✅ API is running..."));

// ================== ERROR HANDLER ==================
app.use(errorHandler);

// For local use only
const getLocalIPAddress = () => {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === "IPv4" && !iface.internal) {
                return iface.address;
            }
        }
    }
    return "localhost";
};

const PORT = process.env.PORT || 5002;
const LOCAL_IP = getLocalIPAddress();

// ================== START SERVER ==================
testDbConnection().then(() => {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`🟢 Server running at:`);
        console.log(`   👉 Localhost: http://localhost:${PORT}`);
        console.log(`   👉 Mobile:    http://${LOCAL_IP}:${PORT}`);
    });
});
