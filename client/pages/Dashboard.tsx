"use client";

import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, MapPin, Heart, User, Mail, Shield, UserCircle } from "lucide-react";
import { useEffect, useState } from "react";
import api from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

const Dashboard = () => {
    const { cartCount } = useCart();
    const { wishlist } = useWishlist();
    const { user } = useAuth();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?.id) return;

        const fetchOrders = async () => {
            try {
                const { data } = await api.get("/orders");
                const userOrders = data.data?.filter(order => order.userId === user.id) || [];
                setOrders(userOrders);
            } catch (err) {
                console.error("❌ Error fetching orders:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [user]);

    const recentOrders = orders.slice(0, 3); // Show latest 3 orders

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Navbar cartCount={cartCount} onSearchChange={() => {}} />

            <main className="flex-1">
                <div className="container mx-auto px-4 py-8">
                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                            My Dashboard
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Manage your account and orders
                        </p>
                    </div>

                    {/* Dashboard Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Link href="/orders">
                            <Card className="group hover:shadow-[var(--shadow-hover)] transition-all hover:-translate-y-1 cursor-pointer border-border">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">My Orders</CardTitle>
                                    <Package className="h-4 w-4 text-primary" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{orders.length}</div>
                                    <p className="text-xs text-muted-foreground">View order history</p>
                                </CardContent>
                            </Card>
                        </Link>

                        <Link href="/orders">
                            <Card className="group hover:shadow-[var(--shadow-hover)] transition-all hover:-translate-y-1 cursor-pointer border-border">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Track Orders</CardTitle>
                                    <MapPin className="h-4 w-4 text-secondary" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {orders.filter(o => o.status !== "Delivered").length}
                                    </div>
                                    <p className="text-xs text-muted-foreground">Active shipments</p>
                                </CardContent>
                            </Card>
                        </Link>

                        <Link href="/wishlist">
                            <Card className="group hover:shadow-[var(--shadow-hover)] transition-all hover:-translate-y-1 cursor-pointer border-border">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Wishlist</CardTitle>
                                    <Heart className="h-4 w-4 text-accent" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{wishlist.length}</div>
                                    <p className="text-xs text-muted-foreground">Saved items</p>
                                </CardContent>
                            </Card>
                        </Link>

                        {/* Compact Profile Summary Card */}
                        <Card className="group hover:shadow-[var(--shadow-hover)] transition-all hover:-translate-y-1 cursor-pointer border-border">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Profile</CardTitle>
                                <User className="h-4 w-4 text-primary" />
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-3">
                                    <UserCircle className="h-10 w-10 text-muted-foreground" />
                                    <div>
                                        <p className="text-base font-semibold">{user?.username || "Guest"}</p>
                                        <p className="text-xs text-muted-foreground">{user?.email || "No email"}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Recent Orders Section */}
                    <div className="mt-12">
                        <h2 className="text-2xl font-bold mb-6">Recent Activity</h2>
                        <Card className="border-border">
                            <CardContent className="pt-6">
                                {loading ? (
                                    <p className="text-muted-foreground">Loading recent activity...</p>
                                ) : recentOrders.length === 0 ? (
                                    <p className="text-muted-foreground">No recent orders found.</p>
                                ) : (
                                    <div className="space-y-4">
                                        {recentOrders.map((order) => (
                                            <div
                                                key={order.id}
                                                className="flex items-center justify-between py-4 border-b last:border-b-0 border-border"
                                            >
                                                <div>
                                                    <p className="font-medium">Order placed</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {order.items?.map((item) => item.productName).join(", ")}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {new Date(order.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <span className="text-sm font-medium text-primary">
                          {order.status || "Pending"}
                        </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Detailed Profile Info (smaller & icon-based) */}
                    {/*<div className="mt-10 max-w-md">*/}
                    {/*    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">*/}
                    {/*        <User className="h-5 w-5 text-primary" /> My Profile Details*/}
                    {/*    </h2>*/}
                    {/*    <Card className="border-border shadow-sm">*/}
                    {/*        <CardContent className="pt-4 space-y-3">*/}
                    {/*            {user ? (*/}
                    {/*                <>*/}
                    {/*                    <div className="flex items-center gap-3 text-sm">*/}
                    {/*                        <User className="h-4 w-4 text-muted-foreground" />*/}
                    {/*                        <span className="font-medium">{user.first_name} {user.last_name}</span>*/}
                    {/*                    </div>*/}
                    {/*                    <div className="flex items-center gap-3 text-sm">*/}
                    {/*                        <Mail className="h-4 w-4 text-muted-foreground" />*/}
                    {/*                        <span>{user.email}</span>*/}
                    {/*                    </div>*/}
                    {/*                    <div className="flex items-center gap-3 text-sm">*/}
                    {/*                        <Shield className="h-4 w-4 text-muted-foreground" />*/}
                    {/*                        <span className={user.status === "active" ? "text-green-500" : "text-red-500"}>*/}
                    {/*    {user.status}*/}
                    {/*  </span>*/}
                    {/*                    </div>*/}
                    {/*                </>*/}
                    {/*            ) : (*/}
                    {/*                <p className="text-muted-foreground">No user information found.</p>*/}
                    {/*            )}*/}
                    {/*        </CardContent>*/}
                    {/*    </Card>*/}
                    {/*</div>*/}
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Dashboard;
