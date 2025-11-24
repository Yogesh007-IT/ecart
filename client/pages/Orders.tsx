"use client";

import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Package,
    MapPin,
    CheckCircle2,
    Clock,
    Star,
    Image as ImageIcon,
    X,
} from "lucide-react";
import api from "@/services/api";
import { toast } from "sonner";

const Orders = () => {
    const { cartCount } = useCart();
    const { user } = useAuth();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [productCache, setProductCache] = useState({});
    const [reviewModal, setReviewModal] = useState({ open: false, product: null });
    const [reviewedProducts, setReviewedProducts] = useState([]);
    const [selectedImages, setSelectedImages] = useState([]);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);

    // Fetch product details with cache
    const fetchProductDetails = async (productId) => {
        if (productCache[productId]) return productCache[productId];
        try {
            const { data } = await api.get(`/products/${productId}`);
            setProductCache((prev) => ({ ...prev, [productId]: data }));
            return data;
        } catch (error) {
            console.error("❌ Failed to fetch product:", productId, error);
            return null;
        }
    };

    // Check if a user already reviewed a product
    const hasReviewed = async (productId) => {
        try {
            const { data } = await api.get(
                `/reviews?userId=${user.id}&productId=${productId}`
            );
            return data.length > 0;
        } catch {
            return false;
        }
    };

    // Fetch orders + enrich with product info
    const fetchOrders = async () => {
        if (!user?.id) return;
        setLoading(true);
        try {
            const { data } = await api.get("/orders");
            if (!data?.data) return;

            const userOrders = data.data.filter((o) => o.userId === user.id);

            const ordersWithDetails = await Promise.all(
                userOrders.map(async (order) => {
                    const enrichedItems = await Promise.all(
                        (order.items || []).map(async (item) => {
                            const product = await fetchProductDetails(item.productId);
                            return {
                                ...item,
                                productName: product?.name || item.productName || "Unknown",
                                productImage: product?.imageUrl || item.productImage || null,
                                price: product?.price || item.price,
                            };
                        })
                    );
                    return { ...order, items: enrichedItems };
                })
            );

            // Check which products already reviewed
            const reviewed = [];
            for (const order of ordersWithDetails) {
                for (const item of order.items) {
                    if (await hasReviewed(item.productId)) reviewed.push(item.productId);
                }
            }

            setReviewedProducts(reviewed);
            setOrders(ordersWithDetails);

            // Automatically open review modal for first delivered & unreviewed product
            for (const order of ordersWithDetails) {
                if (order.status?.toLowerCase() === "delivered") {
                    const unreviewedItem = order.items.find(
                        (item) => !reviewed.includes(item.productId)
                    );
                    if (unreviewedItem) {
                        setReviewModal({ open: true, product: unreviewedItem });
                        break; // open for first eligible product only
                    }
                }
            }
        } catch (error) {
            console.error("❌ Failed to fetch orders:", error);
            toast.error("Failed to load orders");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [user]);

    // Status helpers
    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case "delivered":
                return <CheckCircle2 className="h-5 w-5 text-green-500" />;
            case "shipped":
            case "processing":
                return <Package className="h-5 w-5 text-blue-500" />;
            default:
                return <Clock className="h-5 w-5 text-yellow-500" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "delivered":
                return "bg-green-100 text-green-800";
            case "shipped":
            case "processing":
                return "bg-blue-100 text-blue-800";
            default:
                return "bg-yellow-100 text-yellow-800";
        }
    };

    // Handle image selection + preview
    const handleImageSelect = (e) => {
        const files = Array.from(e.target.files).slice(0, 5 - selectedImages.length); // max 5
        const previews = files.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
        }));
        setSelectedImages((prev) => [...prev, ...previews]);
    };

    const removeImage = (index) => {
        setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    };

    // Submit review with images
    const handleSubmitReview = async (e) => {
        e.preventDefault();
        const form = e.target;
        const { product } = reviewModal;

        if (rating === 0) {
            toast.error("Please select a rating");
            return;
        }

        const formData = new FormData();
        formData.append("productId", product.productId);
        formData.append("userId", user.id);
        formData.append("rating", rating);
        formData.append("title", form.title.value);
        formData.append("comment", form.comment.value);

        selectedImages.forEach((img) => formData.append("images", img.file));

        try {
            await api.post("/reviews", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            toast.success("Review submitted successfully!");
            setReviewedProducts([...reviewedProducts, product.productId]);
            setReviewModal({ open: false, product: null });
            setSelectedImages([]);
            setRating(0);
        } catch (err) {
            console.error(err);
            toast.error("Failed to submit review");
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Navbar cartCount={cartCount} onSearchChange={() => {}} />

            <main className="flex-1">
                <div className="mx-auto px-4 py-8">
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                            My Orders
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Track and manage your recent orders
                        </p>
                    </div>

                    {loading && (
                        <p className="text-center text-muted-foreground">Loading...</p>
                    )}

                    {!loading && orders.length === 0 && (
                        <div className="text-center py-16">
                            <p className="text-muted-foreground text-lg">
                                {user?.id
                                    ? "You haven’t placed any orders yet."
                                    : "Please log in to view your orders."}
                            </p>
                        </div>
                    )}

                    <div className="space-y-6">
                        {orders.map((order) => (
                            <Card key={order.id} className="border-border">
                                <CardContent className="pt-6">
                                    <div className="flex flex-col lg:flex-row justify-between mb-4">
                                        <div className="flex items-center gap-4 mb-4 lg:mb-0">
                                            {getStatusIcon(order.status)}
                                            <div>
                                                <p className="font-semibold text-lg">
                                                    {order.orderNumber || `Order #${order.id}`}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Placed on{" "}
                                                    {new Date(
                                                        order.createdAt
                                                    ).toLocaleDateString("en-IN")}
                                                </p>
                                            </div>
                                        </div>
                                        <Badge className={getStatusColor(order.status)}>
                                            {order.status}
                                        </Badge>
                                    </div>

                                    <div className="space-y-3 mb-4">
                                        {(order.items || []).map((item, index) => (
                                            <div
                                                key={index}
                                                className="flex justify-between items-center py-2 border-b border-border last:border-b-0"
                                            >
                                                <div className="flex items-center gap-3">
                                                    {item.productImage ? (
                                                        <img
                                                            src={
                                                                item.productImage.startsWith("http")
                                                                    ? item.productImage
                                                                    : `http://localhost:5002${item.productImage}`
                                                            }
                                                            alt={item.productName}
                                                            className="w-12 h-12 object-cover rounded-md"
                                                        />
                                                    ) : (
                                                        <div className="w-12 h-12 bg-gray-200 rounded-md" />
                                                    )}
                                                    <div>
                                                        <p className="font-medium">
                                                            {item.productName}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            Qty: {item.quantity}
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className="font-semibold">
                                                    ₹{Number(item.price || 0).toFixed(2)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-border">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-sm">
                                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-muted-foreground">
                                                    {order.shippingAddress
                                                        ? `${order.shippingAddress.address}, ${order.shippingAddress.city}`
                                                        : "No shipping address"}
                                                </span>
                                            </div>

                                            {order.status?.toLowerCase() === "delivered" && (
                                                <p className="text-sm text-green-600">
                                                    Delivered on{" "}
                                                    {order.updatedAt
                                                        ? new Date(
                                                            order.updatedAt
                                                        ).toLocaleDateString("en-IN")
                                                        : "—"}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap gap-3 items-center">
                                            <p className="text-lg font-bold">
                                                Total: ₹{Number(order.totalAmount || 0).toFixed(2)}
                                            </p>

                                            {order.status?.toLowerCase() === "delivered" ? (
                                                <div className="flex gap-2 flex-wrap">
                                                    <Button variant="outline">Buy Again</Button>
                                                    {order.items.map(
                                                        (item) =>
                                                            !reviewedProducts.includes(
                                                                item.productId
                                                            ) && (
                                                                <Button
                                                                    key={item.productId}
                                                                    variant="secondary"
                                                                    onClick={() =>
                                                                        setReviewModal({
                                                                            open: true,
                                                                            product: item,
                                                                        })
                                                                    }
                                                                >
                                                                    Write Review
                                                                </Button>
                                                            )
                                                    )}
                                                </div>
                                            ) : (
                                                <Button variant="outline">Track</Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </main>

            {/* Review Modal */}
            {reviewModal.open && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl w-full max-w-md shadow-lg">
                        <h2 className="text-xl font-semibold mb-4">
                            Review for {reviewModal.product.productName}
                        </h2>

                        <form onSubmit={handleSubmitReview} className="space-y-3">
                            {/* Rating */}
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((num) => (
                                    <Star
                                        key={num}
                                        className={`h-6 w-6 cursor-pointer ${
                                            num <= (hoverRating || rating)
                                                ? "text-yellow-500"
                                                : "text-gray-300"
                                        }`}
                                        onClick={() => setRating(num)}
                                        onMouseEnter={() => setHoverRating(num)}
                                        onMouseLeave={() => setHoverRating(0)}
                                    />
                                ))}
                            </div>

                            {/* Title */}
                            <input
                                name="title"
                                type="text"
                                className="border rounded px-3 py-2 w-full"
                                placeholder="Title (optional)"
                            />

                            {/* Comment */}
                            <textarea
                                name="comment"
                                className="border rounded px-3 py-2 w-full"
                                placeholder="Write your review..."
                                rows={3}
                                required
                            />

                            {/* Image Upload */}
                            <div>
                                <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                                    <ImageIcon className="h-5 w-5" />
                                    <span>Add images (max 5)</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        onChange={handleImageSelect}
                                    />
                                </label>

                                {/* Preview */}
                                {selectedImages.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {selectedImages.map((img, index) => (
                                            <div key={index} className="relative">
                                                <img
                                                    src={img.preview}
                                                    alt="Preview"
                                                    className="w-16 h-16 object-cover rounded-md"
                                                />
                                                <button
                                                    type="button"
                                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                                                    onClick={() => removeImage(index)}
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-2 pt-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setReviewModal({ open: false, product: null });
                                        setSelectedImages([]);
                                        setRating(0);
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">Submit</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default Orders;
