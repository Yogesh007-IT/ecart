"use client";

import { TooltipProvider } from "../components/ui/tooltip";
import { Toaster } from "../components/ui/toaster";
// import { Toaster as Sonner } from "../components/ui/sonner";
import { CartProvider } from "../contexts/CartContext";
import { WishlistProvider } from "../contexts/WishlistContext";
import QueryProvider from "../providers/QueryProvider";
import { AuthProvider } from "../contexts/AuthContext";
import FaviconUpdater from "../components/FaviconUpdater";

export default function ClientLayout({ children }) {
    return (
        <>
            <FaviconUpdater />
            <QueryProvider>
                <AuthProvider>
                    <CartProvider>
                        <WishlistProvider>
                            <TooltipProvider>
                                <Toaster />
                                {children}
                            </TooltipProvider>
                        </WishlistProvider>
                    </CartProvider>
                </AuthProvider>
            </QueryProvider>
        </>
    );
}
