import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Installer from "./pages/installer.jsx";
import Layout from "../src/components/Layout.jsx"
import AuthPage from "./pages/AuthPage.jsx";
import {useAuth} from "./context/AuthContext.jsx";
import Permissions from "./pages/Permissions.jsx";
import {RoleManagement} from "./pages/RoleManagement.jsx";
import UserManagement from "./pages/UserManagement.jsx";
import ProductList from "./pages/Products/ProductList.jsx";
import CategoryManager from "./pages/CategoryManager.jsx";
import BrandManager from "./pages/BrandManager.jsx";
import AttributeManager from "./pages/AttributeManager.jsx";
import VariantManager from "./pages/VariantManager.jsx";
import OrderList from "./pages/orders/index.jsx";
import AdminOrders from "./pages/orders/AdminOrders.jsx";
import CustomersPage from "./pages/customers/index.jsx";
import PaymentMethods from "./pages/payments/methods.jsx";
import PaymentReports from "./pages/payments/reports.jsx";
import PaymentsPage from "./pages/payments/index.jsx";
import RefundsPage from "./pages/payments/refunds.jsx";
import CouponsList from "./pages/coupons/CouponsList.jsx";
import AddCoupon from "./pages/coupons/AddCoupon.jsx";
import CouponUsage from "./pages/coupons/CouponUsage.jsx";
import ShippingDashboard from "./pages/shipping/index.jsx";
import AddShippingMethod from "./pages/shipping/methods/add.jsx";
import ShippingMethodsList from "./pages/shipping/methods/index.jsx";
import ShipmentsList from "./pages/shipping/shipments/index.jsx";
import AddShipment from "./pages/shipping/shipments/add.jsx";
import AdminReviewsPage from "./pages/reviews/index.jsx";
import AttributeValues from "./pages/AttributeValues.jsx";
import VariantAttributePage from "./pages/VariantAttributePage.jsx";
import SlidePage from "./pages/SlidePage.jsx";
import FaviconManager from "./pages/ FaviconManager.jsx";

export default function App() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl">Loading...</div>
            </div>
        );
    }
    return (
        <Router>
            <Routes>
                {/* Default route → Installation */}
                <Route path="/" element={<Navigate to="/cms/products" />} />

                {/* Installation page */}
                <Route path="/install" element={<Installer/>} />
                {/* Admin Dashboard Home */}
                <Route
                    path="/cms/products"
                    element={
                        user ? (
                            <Layout>
                                <ProductList/>
                            </Layout>
                                ) : (
                            <AuthPage />
                        )
                    }
                />

                {/* User Management */}
                <Route
                    path="/cms/users"
                    element={
                        <Layout>
                            <UserManagement />
                        </Layout>
                    }
                />

                {/* Category Management */}
                <Route
                    path="/cms/category"
                    element={
                        <Layout>
                            <CategoryManager />
                        </Layout>
                    }
                />

                <Route
                    path="/cms/brand"
                    element={
                        <Layout>
                            <BrandManager/>
                        </Layout>
                    }
                />

                <Route
                    path="/cms/carosel"
                    element={
                        <Layout>
                            <SlidePage/>
                        </Layout>
                    }
                />

                <Route
                    path="/cms/favicon"
                    element={
                        <Layout>
                            <FaviconManager/>
                        </Layout>
                    }
                />


                {/* Role Management */}
                <Route
                    path="/cms/roles"
                    element={
                        <Layout>
                            <RoleManagement />
                        </Layout>
                    }
                />

                {/* Permissions */}
                <Route
                    path="/cms/permissions"
                    element={
                        <Layout>
                            <Permissions />
                        </Layout>
                    }
                />

                <Route
                    path="/cms/attributes"
                    element={
                        <Layout>
                            <AttributeManager/>
                        </Layout>
                    }
                />

                <Route
                    path="/cms/variants"
                    element={
                        <Layout>
                            <VariantManager/>
                        </Layout>
                    }
                />

                <Route
                    path="/cms/variantattribute"
                    element={
                        <Layout>
                            <VariantAttributePage />
                        </Layout>
                    }
                />

                <Route
                    path="/cms/orders"
                    element={
                        <Layout>
                            <AdminOrders/>
                        </Layout>
                    }
                />

                <Route
                    path="/cms/customers"
                    element={
                        <Layout>
                            <CustomersPage/>
                        </Layout>
                    }
                />

                <Route path="/cms/payments" element={
                    <Layout>
                        <PaymentsPage/>
                    </Layout>
                } />
                <Route path="/cms/payments/methods" element={
                    <Layout>
                        <PaymentMethods />
                    </Layout>} />
                <Route path="/cms/payments/refunds" element={
                    <Layout>
                        <RefundsPage/>
                    </Layout>}
                />
                <Route path="/cms/payments/reports" element={
                    <Layout>
                        <PaymentReports />
                    </Layout>} />


                <Route path="/cms/coupons" element={
                    <Layout>
                        <CouponsList/>
                    </Layout>} />

                <Route path="/cms/coupons/add" element={
                    <Layout>
                        <AddCoupon/>
                    </Layout>} />

                <Route path="/cms/coupons/usage" element={
                    <Layout>
                        <CouponUsage/>
                    </Layout>} />

                {/* SHIPPING OVERVIEW */}
                <Route
                    path="/cms/shipping"
                    element={
                        <Layout>
                            <ShippingDashboard />
                        </Layout>
                    }
                />

                {/* SHIPPING METHODS */}
                <Route
                    path="/cms/shipping/methods"
                    element={
                        <Layout>
                            <ShippingMethodsList />
                        </Layout>
                    }
                />
                <Route
                    path="/cms/shipping/methods/add"
                    element={
                        <Layout>
                            <AddShippingMethod />
                        </Layout>
                    }
                />
                <Route
                    path="/cms/shipping/methods/edit/:id"
                    element={
                        <Layout>
                            <AddShippingMethod />
                        </Layout>
                    }
                />

                {/* SHIPMENTS */}
                <Route
                    path="/cms/shipping/shipments"
                    element={
                        <Layout>
                            <ShipmentsList />
                        </Layout>
                    }
                />
                <Route
                    path="/cms/shipping/shipments/add"
                    element={
                        <Layout>
                            <AddShipment />
                        </Layout>
                    }
                />
                <Route
                    path="/cms/shipping/shipments/edit/:id"
                    element={
                        <Layout>
                            <AddShipment />
                        </Layout>
                    }
                />

                <Route
                    path="/cms/reviews"
                    element={
                        <Layout>
                            <AdminReviewsPage/>
                        </Layout>
                    }
                />

                <Route
                    path="/cms/attributevalue"
                    element={
                        <Layout>
                            <AttributeValues/>
                        </Layout>
                    }
                />

                {/* Fallback route */}
                <Route path="*" element={<h2 className="text-center mt-10 text-gray-600">404 | Page Not Found</h2>} />
            </Routes>
        </Router>
    );
}
