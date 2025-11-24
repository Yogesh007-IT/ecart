"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "../contexts/CartContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button } from "../components/ui/button";
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from "lucide-react";

const Cart = () => {
    const { cartItems, cartCount, updateQuantity, removeFromCart, getCartTotal } = useCart();
    const router = useRouter();
    console.log(cartItems)

    const getValidImageUrl = (url) => {
        if (!url || typeof url !== "string" || url.trim() === "") return "/no-image.png";
        return url.startsWith("http") ? url : `/${url}`;
    };

    if (!cartItems.length) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Navbar cartCount={cartCount} onSearchChange={() => {}} />
                <main className="flex-1 flex items-center justify-center px-4 sm:px-6">
                    <div className="text-center space-y-6 p-4 sm:p-8 max-w-md w-full">
                        <ShoppingBag className="h-16 w-16 sm:h-24 sm:w-24 mx-auto text-muted-foreground" />
                        <h1 className="text-2xl sm:text-3xl font-bold">Your cart is empty</h1>
                        <p className="text-muted-foreground text-sm sm:text-base">Add some products to get started!</p>
                        <Link href="/" className="inline-block w-full sm:w-auto">
                            <Button size="lg" className="w-full sm:w-auto">
                                Continue Shopping
                            </Button>
                        </Link>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Navbar cartCount={cartCount} onSearchChange={() => {}} />

            <main className="flex-1 mx-auto px-3 sm:px-4 py-4 sm:py-8 w-full max-w-7xl">
                {/* Mobile Back Button */}
                <div className="md:hidden mb-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-muted-foreground"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back
                    </Button>
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8 px-2 sm:px-0">Shopping Cart ({cartItems.length})</h1>

                <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-3 sm:space-y-4">
                        {cartItems.map((item) => {
                            const variant = item.variant;
                            const primaryImage = variant?.images?.find(img => img.isPrimary) || variant?.images?.[0];

                            return (
                                <div key={item.id} className="bg-card border border-border rounded-xl p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6">
                                    {/* Product Image */}
                                    <div className="flex items-start gap-4 sm:flex-col sm:items-center">
                                        <Link href={`/product/${item.productId}`} className="flex-shrink-0">
                                            <Image
                                                src={getValidImageUrl(primaryImage?.imageUrl)}
                                                alt={item.product?.name || "Product Image"}
                                                width={96}
                                                height={96}
                                                className="w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 object-cover rounded-lg"
                                                unoptimized={true}
                                            />
                                        </Link>

                                        {/* Mobile Price */}
                                        <div className="sm:hidden flex-1">
                                            <p className="text-lg font-bold text-primary">
                                                ₹{Number(item.price).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <Link href={`/product/${item.productId}`}>
                                            <h3 className="font-semibold text-base sm:text-lg mb-2 hover:text-primary transition-colors line-clamp-2">
                                                {item.product?.name || "Unnamed Product"}
                                            </h3>
                                        </Link>

                                        {/* Selected Attributes */}
                                        {variant?.selectedAttributes?.length > 0 && (
                                            <div className="flex flex-wrap gap-1 sm:gap-2 mb-2 text-xs sm:text-sm text-muted-foreground">
                                                {variant.selectedAttributes.map((attr) => (
                                                    <span key={attr.valueId} className="px-2 py-1 border rounded text-xs">
                                                        {attr.attribute}: {attr.value}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        {/* Desktop Price */}
                                        <div className="hidden sm:block">
                                            <p className="text-xl font-bold text-primary mb-4">
                                                ₹{Number(item.price).toFixed(2)}
                                            </p>
                                        </div>

                                        {/* Quantity Controls */}
                                        <div className="flex items-center justify-between sm:justify-start gap-4">
                                            <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0"
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                >
                                                    <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                                                </Button>
                                                <span className="w-8 sm:w-12 text-center font-semibold text-sm sm:text-base">
                                                    {item.quantity}
                                                </span>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0"
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                >
                                                    <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                                                </Button>
                                            </div>

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                onClick={() => removeFromCart(item.id)}
                                            >
                                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Subtotal - Desktop */}
                                    <div className="hidden sm:block text-right min-w-[100px]">
                                        <p className="text-sm text-muted-foreground mb-1">Subtotal</p>
                                        <p className="text-xl sm:text-2xl font-bold">
                                            ₹{(Number(item.price) * item.quantity).toFixed(2)}
                                        </p>
                                    </div>

                                    {/* Subtotal - Mobile */}
                                    <div className="sm:hidden flex justify-between items-center pt-2 border-t border-border">
                                        <p className="text-sm text-muted-foreground">Subtotal</p>
                                        <p className="text-lg font-bold">
                                            ₹{(Number(item.price) * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 sticky top-4 sm:top-24">
                            <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6">Order Summary</h2>

                            <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span className="font-semibold">₹{getCartTotal().toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Shipping</span>
                                    <span className="font-semibold">₹50.00</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Tax (10%)</span>
                                    <span className="font-semibold">₹{(getCartTotal() * 0.1).toFixed(2)}</span>
                                </div>
                                <div className="border-t border-border pt-2 sm:pt-3 mt-2 sm:mt-3">
                                    <div className="flex justify-between">
                                        <span className="font-bold text-base sm:text-lg">Total</span>
                                        <span className="font-bold text-xl sm:text-2xl text-primary">
                                            ₹{(getCartTotal() + 50 + getCartTotal() * 0.1).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Button
                                className="w-full mb-2 sm:mb-3"
                                size="lg"
                                onClick={() => router.push("/checkout")}
                            >
                                Proceed to Checkout
                            </Button>

                            <Link href="/" className="block">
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

export default Cart;