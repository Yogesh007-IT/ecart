import React from "react";
import {
  Users,
  Building2,
  Handshake,
  UserPlus,
  Package,
  Wrench,
  Receipt,
  ChevronRight,
  Search,
} from "lucide-react";
import { Badge } from "./badge.jsx";
import { useSearch } from "../context/searchContext.jsx";
import { useContacts } from "../context/ContactContext.jsx";
import { useCompany } from "../context/CompanyContext.jsx";

const SearchResults = ({ searchQuery, isVisible, onResultClick }) => {
  const { searchResults, getSearchResultsMutation } = useSearch();

  const { contacts } = useContacts();

  const getContactName = (id) => {
    const contact = contacts?.find((c) => c.id === id);
    return contact
      ? `${contact.firstName} ${contact.lastName}`
      : `Contact #${id}`;
  };

  const { companies } = useCompany();

  const getCompanyName = (id) => {
    console.log("id", id);
    const company = companies?.find((c) => c.id === id);
    return id === undefined
      ? "No Company"
      : company
        ? `${company.name}`
        : `Company #${id}`;
  };

  // Debug logging
  React.useEffect(() => {
    if (searchQuery.length >= 3) {
      console.log("Search query:", searchQuery);

      getSearchResultsMutation.mutate({ id: searchQuery });
    }
  }, [searchQuery]);

  if (!isVisible) return null;

  // Show loading state
  if (getSearchResultsMutation.isPending) {
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 z-50">
        <div className="p-6 text-center">
          <div className="animate-spin w-6 h-6 border-2 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-2"></div>
          <span className="text-sm text-gray-600">Searching...</span>
        </div>
      </div>
    );
  }

  // Show error state
  /*if (error) {
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 z-50">
        <div className="p-6 text-center">
          <span className="text-sm text-red-600">
            Search failed. Please try again.
          </span>
        </div>
      </div>
    );
  }*/

  if (!searchResults) return null;

  // Count total results
  const totalResults = Object.values(searchResults).reduce((total, items) => {
    return total + (Array.isArray(items) ? items.length : 0);
  }, 0);

  // Show no results state
  if (totalResults === 0) {
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 z-50">
        <div className="p-6 text-center">
          <Search className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <span className="text-sm text-gray-600">
            No results found for "{searchQuery}"
          </span>
        </div>
      </div>
    );
  }

  const sections = [
    {
      key: "leads",
      title: "Leads",
      icon: UserPlus,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      key: "contacts",
      title: "Contacts",
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      key: "companies",
      title: "Companies",
      icon: Building2,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      key: "deals",
      title: "Deals",
      icon: Handshake,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      key: "products",
      title: "Products",
      icon: Package,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
    },
    {
      key: "services",
      title: "Services",
      icon: Wrench,
      color: "text-teal-600",
      bgColor: "bg-teal-50",
    },
    {
      key: "invoices",
      title: "Invoices",
      icon: Receipt,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
  ];

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || "";
    switch (statusLower) {
      case "hot lead":
        return "bg-red-100 text-red-800";
      case "warm lead":
        return "bg-orange-100 text-orange-800";
      case "cold lead":
        return "bg-blue-100 text-blue-800";
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "enterprise":
        return "bg-purple-100 text-purple-800";
      case "startup":
        return "bg-indigo-100 text-indigo-800";
      case "available":
        return "bg-blue-100 text-blue-800";
      case "paid":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatResult = (item, sectionKey) => {
    switch (sectionKey) {
      case "leads":
        return {
          title:
            `${item.firstName || ""} ${item.lastName || ""}`.trim() ||
            "Unnamed Lead",
          subtitle: `${getCompanyName?.(item.companyId) || "No company"}`,
          status: item.status || "New Lead",
        };
      case "contacts":
        return {
          title:
            `${item.firstName || ""} ${item.lastName || ""}`.trim() ||
            "Unnamed Contact",
          subtitle: `${getCompanyName?.(item.companyId) || "No company"}`,
          status: item.status || "Active",
        };
      case "companies":
        return {
          title: item.name || "Unnamed Company",
          subtitle: `${item.email}`,
          status: item.type || "Company",
        };
      case "deals":
        return {
          title: item.title || "Unnamed Deal",
          subtitle: `${item.value ? "$" + item.value.toLocaleString() : "No value"} • ${item.stage || "Unknown stage"}`,
          status: item.status || "Active",
        };
      case "products":
        return {
          title: item.name || "Unnamed Product",
          subtitle: `${item.description || "No description"} • ${item.price ? "$" + item.price : "No price"}`,
          status: item.status || "Available",
        };
      case "services":
        return {
          title: item.name || "Unnamed Service",
          subtitle: `${item.description || "No description"} • ${item.price ? "$" + item.price : "No price"}`,
          status: item.status || "Available",
        };
      case "invoices":
        return {
          title: item.invoiceNumber || "No Invoice #",
          subtitle: `${getContactName?.(item.customerId) || "No customer"} • ${item.totalAmount ? "$" + item.totalAmount : "No amount"}`,
          status: item.status || "Draft",
        };
      default:
        return {
          title: item.name || item.title || "Unknown Item",
          subtitle: item.description || "No description",
          status: item.status || "Unknown",
        };
    }
  };

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
      {/* Search Header */}
      <div className="p-4 border-b border-gray-100 bg-gray-50 rounded-t-lg">
        <div className="flex items-center space-x-2">
          <Search className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">
            Search results for "{searchQuery}"
          </span>
          <Badge variant="secondary" className="text-xs">
            {totalResults} results
          </Badge>
        </div>
      </div>

      {/* Search Results Sections */}
      <div className="max-h-80 overflow-y-auto">
        {sections.map((section) => {
          const sectionResults = searchResults[section.key] || [];
          if (sectionResults.length === 0) return null;

          return (
            <div
              key={section.key}
              className="border-b border-gray-100 last:border-b-0"
            >
              {/* Section Header */}
              <div
                className={`px-4 py-3 ${section.bgColor} border-b border-gray-100`}
              >
                <div className="flex items-center space-x-2">
                  <section.icon className={`w-4 h-4 ${section.color}`} />
                  <span className={`font-medium text-sm ${section.color}`}>
                    {section.title}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {sectionResults.length}
                  </Badge>
                </div>
              </div>

              {/* Section Results */}
              <div className="divide-y divide-gray-100">
                {sectionResults.slice(0, 3).map((item, index) => {
                  const formatted = formatResult(item, section.key);
                  return (
                    <div
                      key={`${section.key}-${item.id || index}`}
                      className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center justify-between group transition-colors"
                      onClick={() =>
                        onResultClick && onResultClick(item, section.key)
                      }
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium text-gray-900 text-sm group-hover:text-blue-600 transition-colors">
                            {formatted.title}
                          </h4>
                          <Badge
                            className={`text-xs ${getStatusColor(formatted.status)}`}
                          >
                            {formatted.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600">
                          {formatted.subtitle}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-3 bg-gray-50 border-t border-gray-100 rounded-b-lg">
        <div className="flex items-center justify-between">
          <button
            onClick={() =>
              (window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`)
            }
            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
            View more results →
          </button>
          <span className="text-xs text-gray-500">ESC to close</span>
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
