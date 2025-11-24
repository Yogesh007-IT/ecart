"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import ProductCard from "./ProductCard";
import { toast } from "sonner";

const ProductGrid = ({ onAddToCart }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await api.get("/products");
                const data = Array.isArray(res.data) ? res.data : res.data.data || [];
                const filtered = data.filter((p) => !p.isFeatured);
                setProducts(filtered);
            } catch (error) {
                toast.error("Failed to load products.");
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    if (loading)
        return (
            <div className="text-center py-10 text-muted-foreground">
                Loading products...
            </div>
        );

    if (products.length === 0)
        return (
            <div className="text-center py-20 text-muted-foreground text-lg">
                No products found.
            </div>
        );

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={onAddToCart}
                />
            ))}
        </div>
    );
};

export default ProductGrid;
