"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import ProductCard from "./ProductCard";
import { toast } from "sonner";

const FeaturedProducts = ({ onAddToCart }) => {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                const res = await api.get("/products");
                const data = Array.isArray(res.data) ? res.data : res.data.data || [];
                const featured = data.filter((p) => p.isFeatured === true);
                setFeaturedProducts(featured);
            } catch (error) {
                toast.error("Failed to load featured products.");
            } finally {
                setLoading(false);
            }
        };
        fetchFeatured();
    }, []);

    if (loading)
        return <div className="text-center py-10 text-muted-foreground">Loading...</div>;

    if (featuredProducts.length === 0)
        return (
            <div className="text-center py-10 text-muted-foreground">
                No featured products found.
            </div>
        );

    return (
        <div className="mb-10">
            <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Featured Products
            </h2>
            <p className="text-muted-foreground mb-6">
                Handpicked favorites just for you
            </p>

            <Carousel opts={{ align: "start", loop: true }} className="w-full">
                <CarouselContent className="-ml-4">
                    {featuredProducts.map((product) => (
                        <CarouselItem
                            key={product.id}
                            className="pl-4 md:basis-1/2 lg:basis-1/4"
                        >
                            <ProductCard product={product} onAddToCart={onAddToCart} />
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious className="-left-4" />
                <CarouselNext className="-right-4" />
            </Carousel>
        </div>
    );
};

export default FeaturedProducts;
