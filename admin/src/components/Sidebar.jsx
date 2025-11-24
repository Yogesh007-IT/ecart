import { Link } from "react-router-dom";
import {
    BarChart3,
    ChevronDown,
    ChevronRight,
    FileText,
    Image,
    Mails,
    Settings,
    PlusCircle,
    Shield,
    UserCog,
    X,
    Users,
    UserCheck,
    Tag,
    Package,
    Layers,
    ListChecks,
    Truck,
    Star,
    CreditCard,
    RefreshCw,
    FileBarChart,
    Percent,
    SlidersHorizontal,
    BadgePlus
} from "lucide-react";
import { useState } from "react";

const adminItems = [
    {
        name: "Users & Roles",
        icon: Users,
        module: "admin",
        submenu: [
            { name: "Users", href: "/cms/users", icon: UserCog, module: "admin" },
            { name: "Permissions", href: "/cms/permissions", icon: Shield, module: "admin" },
            { name: "Roles", href: "/cms/roles", icon: UserCheck, module: "admin" },
        ],
    },
    {
        name: "Settings",
        href: "/settings",
        icon: Settings,
        module: "admin",
        submenu: [
            {
                name: "FavIcon",
                href: "/cms/favicon",
                icon: Tag,
                module: "admin",
            },
            {
                name: "Brands",
                href: "/cms/brand",
                icon: Tag,
                module: "admin",
            },
        ],
    },
];

export default function Sidebar({ isOpen, onClose }) {
    const isAdmin = true;

    const navigationItems = [
        {
            name: "Products",
            href: "/",
            icon: Package,
            module: "products",
            submenu: [
                { name: "Add Product", href: "/cms/products", icon: BadgePlus, module: "admin" },
                { name: "Attributes", href: "/cms/attributes", icon: SlidersHorizontal, module: "admin" },
                { name: "Attributes_Value", href: "/cms/attributevalue", icon: SlidersHorizontal, module: "admin" },
                { name: "Category", href: "/cms/category", icon: Layers, module: "admin" },
                { name: "Variants", href: "/cms/variants", icon: ListChecks, module: "admin" },
                { name: "Add Slide Carosel", href: "/cms/carosel", icon: BadgePlus, module: "admin" },
                // { name: "Variant_Attributes", href: "/cms/variantattribute", icon: SlidersHorizontal, module: "admin" },
            ],
        },
        { name: "Orders", href: "/cms/orders", icon: BarChart3, module: "orders" },
        {
            name: "Customers",
            icon: Users,
            module: "customers",
            href: "/cms/customers",
        },
        {
            name: "Payments",
            icon: CreditCard,
            module: "payments",
            href: "/cms/payments",
            submenu: [
                { name: "Payments", href: "/cms/payments", icon: CreditCard, module: "admin" },
                { name: "Refunds", href: "/cms/payments/refunds", icon: RefreshCw, module: "admin" },
                { name: "Methods", href: "/cms/payments/methods", icon: Settings, module: "admin" },
                { name: "Reports", href: "/cms/payments/reports", icon: FileBarChart, module: "admin" },
            ],
        },
        {
            name: "Coupons",
            icon: Percent,
            module: "coupons",
            href: "",
            submenu: [
                { name: "All Coupons", href: "/cms/coupons", icon: Tag, module: "admin" },
                { name: "Add Coupons", href: "/cms/coupons/add", icon: PlusCircle, module: "admin" },
                { name: "Coupons Usage", href: "/cms/coupons/usage", icon: FileText, module: "admin" },
            ],
        },
        {
            name: "Shipping",
            icon: Truck,
            module: "shipping",
            href: "/cms/shipping",
        },
        {
            name: "Ratings & Reviews",
            icon: Star,
            module: "reviews",
            href: "/cms/reviews",
        },
    ];

    const [expandedMenus, setExpandedMenus] = useState(new Set());
    const toggleSubmenu = (itemName) => {
        const newExpanded = new Set(expandedMenus);
        if (newExpanded.has(itemName)) newExpanded.delete(itemName);
        else newExpanded.add(itemName);
        setExpandedMenus(newExpanded);
    };

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={onClose}
                />
            )}
            <div
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
                    isOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
                    <div className="flex items-center">
                        <span className="ml-2 text-xl font-bold text-gray-900">Admin Panel</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="lg:hidden text-gray-400 hover:text-gray-600"
                        data-testid="button-close-sidebar"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="mt-6 px-4 h-full overflow-y-auto pb-20">
                    <div className="space-y-2">
                        {navigationItems.map((item) => {
                            const isExpanded = expandedMenus.has(item.name);
                            const Icon = item.icon;

                            return (
                                <div key={item.name}>
                                    {item.submenu ? (
                                        <>
                                            <button
                                                onClick={() => toggleSubmenu(item.name)}
                                                className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors text-gray-700 hover:bg-gray-100`}
                                            >
                                                <Icon className="w-5 h-5 mr-3" />
                                                {item.name}
                                                {isExpanded ? (
                                                    <ChevronDown className="w-4 h-4 ml-auto" />
                                                ) : (
                                                    <ChevronRight className="w-4 h-4 ml-auto" />
                                                )}
                                            </button>
                                            {isExpanded && (
                                                <div className="ml-6 mt-2 space-y-1">
                                                    {item.submenu.map((subItem) => {
                                                        const SubIcon = subItem.icon;
                                                        return (
                                                            <Link
                                                                key={subItem.name}
                                                                to={subItem.href}
                                                                className={`flex items-center px-4 py-2 text-sm rounded-lg transition-colors text-gray-600 hover:bg-gray-100`}
                                                                onClick={() =>
                                                                    window.innerWidth < 1024 && onClose()
                                                                }
                                                            >
                                                                <SubIcon className="w-5 h-5 mr-3" />
                                                                {subItem.name}
                                                            </Link>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <Link
                                            to={item.href}
                                            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors text-gray-700 hover:bg-gray-100`}
                                            onClick={() => window.innerWidth < 1024 && onClose()}
                                        >
                                            <Icon className="w-5 h-5 mr-3" />
                                            {item.name}
                                        </Link>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {isAdmin && (
                        <div className="mt-8">
                            <div className="px-4 mb-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Administration
                </span>
                            </div>
                            <div className="space-y-2">
                                {adminItems.map((item) => {
                                    const isExpanded = expandedMenus.has(item.name);
                                    const Icon = item.icon;
                                    return (
                                        <div key={item.name}>
                                            {item.submenu ? (
                                                <>
                                                    <button
                                                        onClick={() => toggleSubmenu(item.name)}
                                                        className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors text-gray-700 hover:bg-gray-100`}
                                                    >
                                                        <Icon className="w-5 h-5 mr-3" />
                                                        {item.name}
                                                        {isExpanded ? (
                                                            <ChevronDown className="w-4 h-4 ml-auto" />
                                                        ) : (
                                                            <ChevronRight className="w-4 h-4 ml-auto" />
                                                        )}
                                                    </button>
                                                    {isExpanded && (
                                                        <div className="ml-6 mt-2 space-y-1">
                                                            {item.submenu.map((subItem) => {
                                                                const SubIcon = subItem.icon;
                                                                return (
                                                                    <Link
                                                                        key={subItem.name}
                                                                        to={subItem.href}
                                                                        className={`flex items-center px-4 py-2 text-sm rounded-lg transition-colors text-gray-600 hover:bg-gray-100`}
                                                                        onClick={() =>
                                                                            window.innerWidth < 1024 && onClose()
                                                                        }
                                                                    >
                                                                        <SubIcon className="w-5 h-5 mr-3" />
                                                                        {subItem.name}
                                                                    </Link>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </>
                                            ) : (
                                                <Link
                                                    to={item.href}
                                                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors text-gray-700 hover:bg-gray-100`}
                                                    onClick={() => window.innerWidth < 1024 && onClose()}
                                                >
                                                    <Icon className="w-5 h-5 mr-3" />
                                                    {item.name}
                                                </Link>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </nav>
            </div>
        </>
    );
}
