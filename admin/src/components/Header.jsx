import { useState } from "react";
import {
    ChevronDown,
    ChevronRight,
    Lock,
    Menu,
    Search,
    Shield,
    User,
    PlusIcon,
} from "lucide-react";

// import { useLocation } from "react-router-dom";
// import ChangePasswordModal from "../components/modals/ChangePasswordModal";
// import { useAuth } from "../context/AuthContext.jsx";
// import SearchResults from "./SearchResults.jsx";
// import { useRoles } from "../context/rolesContext.jsx";
import { Button } from "./button.jsx";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "./dropdown-menu.jsx";
import api from "../services/api.js";
// import { useLeads } from "../context/LeadContext.jsx";

const breadcrumbMap = {
    "/": "Dashboard",
    "/customers": "Customers",
    "/companies": "Companies",
    "/deals": "Deals",
    "/leads": "Leads",
    "/services": "Services",
    "/products": "Products",
    "/invoices": "Invoices",
    "/quotes": "Quotes",
    "/reports": "Reports",
    "/users": "User Management",
    "/permissions": "Permissions",
    "/settings": "Settings",
    "/ai-assistant": "AI Assistant",
    "/ai-insights": "AI Insights",
    "/category": "Category",
};

export default function Header({ onMenuClick }) {
    // const location = useLocation();
    // const { user, logoutMutation } = useAuth();
    // const [searchQuery, setSearchQuery] = useState("");
    // const [showPasswordModal, setShowPasswordModal] = useState(false);
    // const [showSearchTooltip, setShowSearchTooltip] = useState(false);
    // const [showSearchResults, setShowSearchResults] = useState(false);

    const [openMenu, setOpenMenu] = useState(false);

    const handleLogout = async () => {
        try {
            await api.post("/logout"); // call backend to clear cookie
            window.location.href = "/cms"; // redirect after logout
        } catch (err) {
            console.error("Logout failed:", err);
        }
    };
    // const currentPage = breadcrumbMap[location.pathname] || "Dashboard";

    // const { roles } = useRoles();
    //
    // const getRoleName = (roleId) => {
    //     return roles?.find((r) => r.id === roleId)?.name || `Role #${roleId}`;
    // };

    // const { setIsLeadDialogOpen } = useLeads();

    return (
        <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="flex items-center justify-between h-16 px-6">
                <div className="flex items-center">
                    <button
                        onClick={onMenuClick}
                        className="text-gray-400 hover:text-gray-600 lg:hidden"
                        data-testid="button-hamburger-menu"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <nav className="ml-6 lg:ml-0">
                        <ol className="flex items-center space-x-2 text-sm">
                            <li>
                                {/*<a*/}
                                {/*    href="/"*/}
                                {/*    className="text-gray-500 hover:text-gray-700"*/}
                                {/*    data-testid="link-breadcrumb-home"*/}
                                {/*>*/}
                                {/*    Home*/}
                                {/*</a>*/}
                            </li>
                            <li>
                                {/*<ChevronRight className="text-gray-300 w-3 h-3" />*/}
                            </li>
                            <li
                                className="text-gray-900 font-medium"
                                data-testid="text-breadcrumb-current"
                            >
                                {/*{currentPage}*/}
                            </li>
                        </ol>
                    </nav>
                </div>

                <div className="flex items-center space-x-4">
                    {/* Search */}
                    <div className="relative hidden md:block">
                        {/*<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">*/}
                        {/*    <Search className="text-gray-400 w-4 h-4" />*/}
                        {/*</div>*/}
                        {/*<input*/}
                        {/*    type="text"*/}
                        {/*    placeholder="Search customers, companies..."*/}
                        {/*    className="block w-84 pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"*/}
                        {/*    value={searchQuery}*/}
                        {/*    onChange={(e) => {*/}
                        {/*        setSearchQuery(e.target.value);*/}
                        {/*        if (e.target.value.length >= 3) {*/}
                        {/*            setShowSearchTooltip(false);*/}
                        {/*            setShowSearchResults(true);*/}
                        {/*        } else {*/}
                        {/*            setShowSearchResults(false);*/}
                        {/*        }*/}
                        {/*    }}*/}
                        {/*    onFocus={() => {*/}
                        {/*        if (searchQuery.length < 3) {*/}
                        {/*            setShowSearchTooltip(true);*/}
                        {/*        } else if (searchQuery.length >= 3) {*/}
                        {/*            setShowSearchResults(true);*/}
                        {/*        }*/}
                        {/*    }}*/}
                        {/*    onBlur={() => {*/}
                        {/*        // Delay hiding to allow clicks on search results*/}
                        {/*        setTimeout(() => {*/}
                        {/*            setShowSearchTooltip(false);*/}
                        {/*            setShowSearchResults(false);*/}
                        {/*        }, 150);*/}
                        {/*    }}*/}
                        {/*    data-testid="input-search"*/}
                        {/*/>*/}

                        {/* Search Tooltip */}
                        {/*{showSearchTooltip && searchQuery.length < 3 && (*/}
                        {/*    <div className="absolute top-full left-0 mt-2 bg-gray-800 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-50 whitespace-nowrap">*/}
                        {/*        <div className="relative">*/}
                        {/*            Type at least 3 characters to search*/}
                        {/*            /!* Arrow pointing up *!/*/}
                        {/*            <div className="absolute -top-1 left-4 w-2 h-2 bg-gray-800 transform rotate-45"></div>*/}
                        {/*        </div>*/}
                        {/*    </div>*/}
                        {/*)}*/}

                        {/* Search Results */}
                        {/*<SearchResults*/}
                        {/*    searchQuery={searchQuery}*/}
                        {/*    isVisible={showSearchResults && searchQuery.length >= 3}*/}
                        {/*    onResultClick={(section, result) => {*/}
                        {/*        // Handle navigation to specific result*/}
                        {/*        console.log(`Navigate to ${section}:`, result);*/}
                        {/*        setShowSearchResults(false);*/}
                        {/*        setSearchQuery("");*/}
                        {/*    }}*/}
                        {/*/>*/}
                    </div>

                    {/*<DropdownMenu>*/}
                    {/*    <DropdownMenuTrigger asChild>*/}
                    {/*        <Button className={"h-9 "} data-testid="button-create-lead">*/}
                    {/*            <PlusIcon />*/}
                    {/*        </Button>*/}
                    {/*    </DropdownMenuTrigger>*/}
                    {/*    <DropdownMenuContent align="end" className="w-46">*/}
                    {/*        <DropdownMenuItem*/}
                    {/*            onClick={() => {*/}
                    {/*                setIsLeadDialogOpen(true);*/}
                    {/*            }}*/}
                    {/*        >*/}
                    {/*            Add Lead*/}
                    {/*        </DropdownMenuItem>*/}
                    {/*    </DropdownMenuContent>*/}
                    {/*</DropdownMenu>*/}

                    {/* User Menu */}
              {/*      <div className="relative group">*/}
              {/*          <button*/}
              {/*              onClick={() => setOpenMenu(!openMenu)}*/}
              {/*              className="flex items-center space-x-3 text-sm focus:outline-none"*/}
              {/*              data-testid="button-user-menu"*/}
              {/*          >*/}
              {/*              {user?.profileImageUrl ? (*/}
              {/*                  <img*/}
              {/*                      className="h-8 w-8 rounded-full object-cover"*/}
              {/*                      src={user.profileImageUrl}*/}
              {/*                      alt="User profile"*/}
              {/*                  />*/}
              {/*              ) : (*/}
              {/*                  <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">*/}
              {/*    <span className="text-primary-600 font-medium text-sm">*/}
              {/*      {!user?.firstName || user.firstName.trim() === ""*/}
              {/*          ? getRoleName(user.roleId).charAt(0).toUpperCase()*/}
              {/*          : `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`}*/}
              {/*    </span>*/}
              {/*                  </div>*/}
              {/*              )}*/}
              {/*              <span className="hidden md:block text-gray-700 font-medium">*/}
              {/*  {!user?.firstName || user.firstName.trim() === ""*/}
              {/*      ? getRoleName(user.roleId)*/}
              {/*      : `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`}*/}
              {/*</span>*/}
              {/*              <ChevronDown className="text-gray-400 w-3 h-3" />*/}
              {/*          </button>*/}

              {/*          /!* Dropdown menu *!/*/}
              {/*          {openMenu && (*/}
              {/*              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">*/}
              {/*                  <div className="px-4 py-2 border-b border-gray-200">*/}
              {/*                      <p className="text-sm font-medium text-gray-900">*/}
              {/*                          {!user?.firstName || user.firstName.trim() === ""*/}
              {/*                              ? getRoleName(user.roleId)*/}
              {/*                              : `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`}*/}
              {/*                      </p>*/}
              {/*                      <p className="text-sm text-gray-500">{user?.email}</p>*/}
              {/*                  </div>*/}

              {/*                  <div className="py-1">*/}
              {/*                      <button*/}
              {/*                          onClick={() => setShowPasswordModal(true)}*/}
              {/*                          className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"*/}
              {/*                          data-testid="button-change-password"*/}
              {/*                      >*/}
              {/*                          <Lock className="w-4 h-4 mr-2" />*/}
              {/*                          Change Password*/}
              {/*                      </button>*/}

              {/*                      {user?.role === "admin" && (*/}
              {/*                          <a*/}
              {/*                              href="/users"*/}
              {/*                              className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"*/}
              {/*                              data-testid="link-user-management"*/}
              {/*                          >*/}
              {/*                              <Shield className="w-4 h-4 mr-2" />*/}
              {/*                              User Management*/}
              {/*                          </a>*/}
              {/*                      )}*/}

              {/*                      {user?.isImpersonating && (*/}
              {/*                          <button*/}
              {/*                              onClick={() => {*/}
              {/*                                  fetch("/api/admin/stop-impersonation", {*/}
              {/*                                      method: "POST",*/}
              {/*                                      headers: {*/}
              {/*                                          Authorization: `Bearer ${localStorage.getItem("token")}`,*/}
              {/*                                          "Content-Type": "application/json",*/}
              {/*                                      },*/}
              {/*                                  })*/}
              {/*                                      .then((res) => res.json())*/}
              {/*                                      .then((data) => {*/}
              {/*                                          if (data.token) {*/}
              {/*                                              localStorage.setItem("token", data.token);*/}
              {/*                                              window.location.reload();*/}
              {/*                                          }*/}
              {/*                                      });*/}
              {/*                              }}*/}
              {/*                              className="flex items-center w-full text-left px-4 py-2 text-sm text-orange-600 hover:bg-orange-50"*/}
              {/*                              data-testid="button-stop-impersonation"*/}
              {/*                          >*/}
              {/*                              <User className="w-4 h-4 mr-2" />*/}
              {/*                              Stop Impersonation*/}
              {/*                          </button>*/}
              {/*                      )}*/}
              {/*                  </div>*/}

              {/*                  <div className="border-t border-gray-200 pt-1">*/}
              {/*                      <button*/}
              {/*                          onClick={() => {*/}
              {/*                              logoutMutation.mutate();*/}
              {/*                          }}*/}
              {/*                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"*/}
              {/*                          data-testid="button-logout"*/}
              {/*                      >*/}
              {/*                          Sign out*/}
              {/*                      </button>*/}
              {/*                  </div>*/}
              {/*              </div>*/}
              {/*          )}*/}
              {/*      </div>*/}
                    <Button  onClick={() => {
                        handleLogout();
                        window.innerWidth < 1024 && onClose();
                    }}>
                        Log Out
                    </Button>
                </div>
            </div>

            {/*<ChangePasswordModal*/}
            {/*    open={showPasswordModal}*/}
            {/*    onClose={() => setShowPasswordModal(false)}*/}
            {/*    user={user}*/}
            {/*/>*/}
        </header>
    );
}
