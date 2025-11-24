"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/services/api";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { ArrowRight, Sparkles } from "lucide-react";

const FeaturedCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get("/categories");

                // ✅ Normalize data structure from API
                const data =
                    Array.isArray(res.data)
                        ? res.data
                        : Array.isArray(res.data?.data)
                            ? res.data.data
                            : Array.isArray(res.data?.categories)
                                ? res.data.categories
                                : [];

                if (!Array.isArray(data)) {
                    console.warn("⚠️ Unexpected categories response:", res.data);
                }

                setCategories(data);
            } catch (error) {
                console.error("❌ Error fetching categories:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    if (loading) {
        return (
            <div className="mb-16 w-full px-2 sm:px-4">
                <div className="flex justify-center">
                    <div className="flex items-center space-x-2 py-16">
                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent"></div>
                        <p className="text-muted-foreground text-lg">Loading categories...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (categories.length === 0) {
        return (
            <div className="mb-16 w-full px-2 sm:px-4">
                <div className="flex justify-center">
                    <p className="text-muted-foreground text-lg py-16">No categories found.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="mb-20 w-full px-2 sm:px-4">
            {/* Massive Carousel */}
            <Carousel
                opts={{
                    align: "start",
                    loop: true,
                }}
                className="w-full relative"
            >
                <CarouselContent className="-ml-6">
                    {categories.map((category, index) => (
                        <CarouselItem
                            key={category.id}
                            className="pl-6 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                        >
                            <Link href={`/category/${category.slug || category.id}`}>
                                <div
                                    className="group relative overflow-hidden rounded-3xl border-2 border-white/20 transition-all duration-700 hover:shadow-2xl hover:-translate-y-3 hover:scale-105 hover:border-white/40 animate-fade-in"
                                    style={{
                                        animationDelay: `${index * 100}ms`,
                                        backgroundImage: category.image
                                            ? `url(${category.image})`
                                            : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                        backgroundSize: "cover",
                                        backgroundPosition: "center",
                                        height: "280px",
                                    }}
                                >
                                    {/* Animated Background */}
                                    <div
                                        className="absolute inset-0 bg-cover bg-center transition-all duration-1000 group-hover:scale-110"
                                        style={{
                                            backgroundImage: category.image
                                                ? `url(${category.image})`
                                                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                        }}
                                    />

                                    {/* Multi-layer Gradient Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-black/50 via-black/30 to-black/70 group-hover:from-black/40 group-hover:via-black/20 group-hover:to-black/60 transition-all duration-700" />

                                    {/* Animated Sparkle Particles */}
                                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                        <div className="absolute top-4 left-4 animate-pulse">
                                            <Sparkles className="h-4 w-4 text-yellow-300" />
                                        </div>
                                        <div className="absolute top-8 right-8 animate-pulse delay-300">
                                            <Sparkles className="h-3 w-3 text-yellow-200" />
                                        </div>
                                        <div className="absolute bottom-12 left-8 animate-pulse delay-700">
                                            <Sparkles className="h-2 w-2 text-yellow-100" />
                                        </div>
                                    </div>

                                    {/* Shine Effect */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 transform translate-x-[-150%] group-hover:translate-x-[150%] transition-transform duration-1200" />

                                    {/* Content */}
                                    <div className="relative z-10 flex flex-col justify-between h-full p-6 text-white">
                                        {/* Top Badge with Animation */}
                                        <div className="flex justify-end">
                                            <div className="bg-white/20 backdrop-blur-lg rounded-full px-4 py-2 border border-white/40 transform group-hover:scale-110 group-hover:bg-white/30 transition-all duration-500 shadow-lg">
                                                <span className="font-bold text-base">
                                                    {category.productCount || category.products?.length || 0}
                                                </span>
                                                <span className="text-xs opacity-90 ml-1">Products</span>
                                            </div>
                                        </div>

                                        {/* Bottom Content with Enhanced Animations */}
                                        <div className="transform group-hover:translate-y-[-8px] transition-all duration-700">
                                            <h3 className="font-bold text-2xl mb-3 capitalize drop-shadow-2xl transform group-hover:scale-105 transition-transform duration-500">
                                                {category.name}
                                            </h3>
                                            <div className="flex items-center opacity-0 group-hover:opacity-100 transform translate-y-6 group-hover:translate-y-0 transition-all duration-700 delay-200">
                                                <span className="text-base font-semibold mr-2 bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                                                    Explore Now
                                                </span>
                                                <ArrowRight className="h-4 w-4 transform group-hover:translate-x-2 transition-transform duration-500 group-hover:scale-110" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Animated Border Glow */}
                                    <div className="absolute inset-0 rounded-3xl border-2 border-white/30 group-hover:border-white/60 group-hover:shadow-glow transition-all duration-700" />

                                    {/* Pulse Effect on Hover */}
                                    <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-white/20 group-hover:animate-pulse-slow transition-all duration-1000" />
                                </div>
                            </Link>
                        </CarouselItem>
                    ))}
                </CarouselContent>

                {/* Enhanced Navigation Buttons */}
                <CarouselPrevious className="-left-8 sm:-left-12 h-12 w-12 bg-background/90 backdrop-blur-md border-2 border-border hover:bg-background hover:scale-110 hover:shadow-lg hover:border-primary/50 transition-all duration-300 shadow-md" />
                <CarouselNext className="-right-8 sm:-right-12 h-12 w-12 bg-background/90 backdrop-blur-md border-2 border-border hover:bg-background hover:scale-110 hover:shadow-lg hover:border-primary/50 transition-all duration-300 shadow-md" />
            </Carousel>

            {/* Custom CSS for animations */}
            <style jsx>{`
                @keyframes fade-in {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fade-in {
                    animation: fade-in 0.6s ease-out forwards;
                }
                @keyframes pulse-slow {
                    0%, 100% {
                        opacity: 1;
                    }
                    50% {
                        opacity: 0.7;
                    }
                }
                .animate-pulse-slow {
                    animation: pulse-slow 2s ease-in-out infinite;
                }
                .shadow-glow {
                    box-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
                }
            `}</style>
        </div>
    );
};

export default FeaturedCategories;