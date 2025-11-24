"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CreditCard, Wallet } from "lucide-react";
import { toast } from "sonner";
import api from "@/services/api";

const Checkout = () => {
    const { cartItems, cartCount, clearCart } = useCart();
    const { user } = useAuth();
    const router = useRouter();

    const [paymentMethod, setPaymentMethod] = useState("cod");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false); // Track order success

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
    });

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const getCartTotal = () =>
        cartItems.reduce((acc, item) => acc + parseFloat(item.price) * item.quantity, 0);

    const subtotal = getCartTotal();
    const shipping = 10;
    const tax = subtotal * 0.1;
    const total = subtotal + shipping + tax;

    // Validate Next.js Image src
    const getValidImageUrl = (url) => {
        if (!url || typeof url !== "string" || url.trim() === "") return "/placeholder.png";
        return url.startsWith("http") ? url : `/${url}`;
    };

    // Handle order placement
    const handlePayment = async () => {
        if (!user) {
            toast.error("Please log in to place an order");
            return router.push("/login");
        }

        if (!formData.name || !formData.email || !formData.phone || !formData.address) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (cartItems.length === 0) {
            toast.error("Cart is empty");
            return;
        }

        setLoading(true);
        try {
            const orderPayload = {
                userId: user.id,
                status: "pending",
                subtotal,
                taxAmount: tax,
                shippingAmount: shipping,
                totalAmount: total,
                shippingAddress: formData,
                paymentMethod,
                items: cartItems.map((item) => ({
                    productId: item.productId,
                    variantData: item.variant || null,
                    productName: item.product?.name || item.name,
                    productImage: item.product?.image || item.variant?.images?.[0]?.imageUrl || null,
                    quantity: item.quantity,
                    price: parseFloat(item.price),
                    totalPrice: parseFloat(item.price) * item.quantity,
                })),
            };

            const res = await api.post("/orders", orderPayload);

            if (res.data.success) {
                clearCart();
                setSuccess(true); // Show success screen
            } else {
                toast.error(res.data.message || "Failed to place order");
            }
        } catch (error) {
            console.error("❌ Order error:", error);
            toast.error("Something went wrong while placing order");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (cartItems.length === 0 && !success) {
            router.push("/cart");
        }
    }, [cartItems, router, success]);

    // ✅ Success Screen
    if (success) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Navbar cartCount={0} onSearchChange={() => {}} />
                <main className="flex-1 flex flex-col items-center justify-center px-4">
                    <h1 className="text-3xl font-bold mb-4 text-green-600">
                        🎉 Order Placed Successfully!
                    </h1>
                    <p className="text-muted-foreground mb-6 text-center">
                        Thank you for your purchase. Your order has been received.
                    </p>
                    <Button size="lg" onClick={() => router.push("/")}>
                        Continue Shopping
                    </Button>
                </main>
                <Footer />
            </div>
        );
    }

    if (cartItems.length === 0) return null;

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Navbar cartCount={cartCount} onSearchChange={() => {}} />
            <main className="flex-1 container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-8">Checkout</h1>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Checkout Form */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Shipping Info */}
                        <div className="bg-card border border-border rounded-xl p-6">
                            <h2 className="text-xl font-bold mb-6">Shipping Information</h2>
                            <div className="grid md:grid-cols-2 gap-4">
                                {["name","email","phone","address","city","state","pincode"].map((field) => (
                                    <div key={field} className={field === "address" ? "md:col-span-2" : undefined}>
                                        <Label htmlFor={field}>
                                            {field.charAt(0).toUpperCase() + field.slice(1)}
                                            {["name","email","phone","address"].includes(field) ? "*" : ""}
                                        </Label>
                                        <Input
                                            id={field}
                                            name={field}
                                            value={formData[field]}
                                            onChange={handleInputChange}
                                            placeholder={`Enter ${field}`}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="bg-card border border-border rounded-xl p-6">
                            <h2 className="text-xl font-bold mb-6">Payment Method</h2>
                            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg mb-3 cursor-pointer hover:bg-muted/50 transition-colors">
                                    <RadioGroupItem value="razorpay" id="razorpay" />
                                    <Label htmlFor="razorpay" className="flex items-center gap-2 cursor-pointer flex-1">
                                        <Wallet className="h-5 w-5 text-primary" />
                                        <div>
                                            <div className="font-semibold">Razorpay</div>
                                            <div className="text-sm text-muted-foreground">UPI, Cards, Wallets & More</div>
                                        </div>
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                                    <RadioGroupItem value="cod" id="cod" />
                                    <Label htmlFor="cod" className="flex items-center gap-2 cursor-pointer flex-1">
                                        <CreditCard className="h-5 w-5 text-primary" />
                                        <div>
                                            <div className="font-semibold">Cash on Delivery</div>
                                            <div className="text-sm text-muted-foreground">Pay when you receive</div>
                                        </div>
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-card border border-border rounded-xl p-6 sticky top-24">
                            <h2 className="text-xl font-bold mb-6">Order Summary</h2>

                            <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                                {cartItems.map((item) => {
                                    const variant = item.variant;
                                    const primaryImage = variant?.images?.find(img => img.isPrimary) || variant?.images?.[0];
                                    return (
                                        <div key={item.id} className="flex gap-3">
                                            <Image
                                                src={getValidImageUrl(primaryImage?.imageUrl || item.product?.image)}
                                                alt={item.product?.name || "Product"}
                                                width={64}
                                                height={64}
                                                className="w-16 h-16 object-cover rounded"
                                                unoptimized
                                            />
                                            <div className="flex-1">
                                                <p className="text-sm font-semibold line-clamp-1">
                                                    {item.product?.name || item.name}
                                                </p>
                                                {variant?.selectedAttributes?.length > 0 && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {variant.selectedAttributes.map(attr => `${attr.attribute}: ${attr.value}`).join(", ")}
                                                    </p>
                                                )}
                                                <p className="text-xs text-muted-foreground">
                                                    Qty: {item.quantity} × ₹{item.price}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="space-y-3 mb-6 border-t border-border pt-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Shipping</span>
                                    <span className="font-semibold">₹{shipping.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Tax</span>
                                    <span className="font-semibold">₹{tax.toFixed(2)}</span>
                                </div>
                                <div className="border-t border-border pt-3 mt-3">
                                    <div className="flex justify-between">
                                        <span className="font-bold text-lg">Total</span>
                                        <span className="font-bold text-2xl text-primary">₹{total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            <Button
                                className="w-full mb-3"
                                size="lg"
                                onClick={handlePayment}
                                disabled={loading}
                            >
                                {loading ? "Processing..." : `Place Order - ₹${total.toFixed(2)}`}
                            </Button>

                            <Link href="/">
                                <Button variant="outline" className="w-full" size="lg">
                                    Continue Shopping
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Checkout;
