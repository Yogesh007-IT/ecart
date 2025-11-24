"use client";
import dynamic from "next/dynamic";
import { ShoppingCart, Search, User, LogIn, UserPlus, LayoutDashboard, Package, Heart, LogOut } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext"; // ✅ import cart context

const MainNavigation = dynamic(() => import("./NavigationMenu"), { ssr: false });

export default function Navbar({ onSearchChange }) {
    const { user, logoutMutation } = useAuth();
    const { cartItems } = useCart(); // ✅ get cart items from context

    const cartCount = cartItems?.length || 0; // compute count dynamically

    const handleLogout = () => {
        if (!logoutMutation.isLoading) {
            logoutMutation.mutate();
        }
    };

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="mx-auto px-4 h-16 flex items-center justify-between gap-4">
                {/* Logo + Navigation */}
                <div className="flex items-center gap-8">
                    <Link href="/">
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-[hsl(36,71%,61%)] to-[hsl(36,71%,61%)] bg-clip-text text-transparent cursor-pointer">
                            Risva Cart
                        </h1>
                    </Link>
                </div>


                {/* Profile, Wishlist & Cart */}
                <div className="flex items-center gap-2">

                    {/* Search bar */}
                    <div className="flex-1 max-w-xl mx-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search products..."
                                className="pl-10"
                                onChange={(e) => onSearchChange?.(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Wishlist icon, only if logged in */}
                    {user && (
                        <Link href="/wishlist" className="relative p-2 bg-transparent hover:bg-primary rounded-lg transition-colors">
                            <Heart className="h-6 w-6 text-foreground" />
                        </Link>
                    )}

                    {/* Profile dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button  className="relative p-2 bg-transparent rounded-lg hover:bg-primary  transition-colors">
                                <User className=" w-6 h-6   text-foreground " />
                            </button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="w-56">
                            {user ? (
                                <>
                                    <DropdownMenuItem asChild>
                                        <Link href="/dashboard" className="flex items-center cursor-pointer">
                                            <LayoutDashboard className="h-4 w-4 mr-2" />
                                            Dashboard
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/orders" className="flex items-center cursor-pointer">
                                            <Package className="h-4 w-4 mr-2" />
                                            Orders
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        className="flex items-center text-[hsl(36,71%,61%)] cursor-pointer"
                                        onClick={handleLogout}
                                    >
                                        <LogOut className="h-4 w-4 mr-2" />
                                        {logoutMutation.isLoading ? "Logging out..." : "Logout"}
                                    </DropdownMenuItem>
                                </>
                            ) : (
                                <>
                                    <DropdownMenuItem asChild>
                                        <Link href="/login" className="flex items-center cursor-pointer">
                                            <LogIn className="h-4 w-4 mr-2" />
                                            Login
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/register" className="flex items-center cursor-pointer">
                                            <UserPlus className="h-4 w-4 mr-2" />
                                            Register
                                        </Link>
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Cart icon with badge */}
                    <Link href="/cart" className="relative p-2 bg-transparent hover:bg-primary rounded-lg transition-colors">
                        <ShoppingCart className="h-6 w-6 text-foreground" />
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-semibold">
                {cartCount}
            </span>
                        )}
                    </Link>
                </div>

            </div>
        </nav>
    );
}
