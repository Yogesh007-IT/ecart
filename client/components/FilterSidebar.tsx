"use client";

import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import api from "@/services/api";

interface FilterSidebarProps {
    selectedCategories: string[];
    onCategoryChange: (category: string) => void;
    priceRange: number[];
    onPriceRangeChange: (range: number[]) => void;
    selectedRatings: number[];
    onRatingChange: (rating: number) => void;
}

const FilterSidebar = ({
                           selectedCategories,
                           onCategoryChange,
                           priceRange,
                           onPriceRangeChange,
                           selectedRatings,
                           onRatingChange,
                       }: FilterSidebarProps) => {
    const [categories, setCategories] = useState<string[]>([]);
    const [ratings, setRatings] = useState<number[]>([5, 4, 3, 2, 1]);
    const [maxPrice, setMaxPrice] = useState(5000);

    // ✅ Fetch categories from API
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get("/categories");
                const names = res.data.map((c: any) => c.name);
                setCategories(names);
            } catch (err) {
                console.error("Failed to fetch categories:", err);
            }
        };
        fetchCategories();
    }, []);

    // ✅ Fetch max price dynamically
    useEffect(() => {
        const fetchMaxPrice = async () => {
            try {
                const res = await api.get("/products");
                const prices = res.data.map((p: any) => Number(p.price));
                setMaxPrice(Math.max(...prices, 5000));
            } catch (err) {
                console.error("Failed to fetch max price:", err);
            }
        };
        fetchMaxPrice();
    }, []);

    return (
        <aside className="w-full md:w-64 bg-card border border-border rounded-lg p-6 h-fit sticky top-20">
            <h2 className="text-xl font-bold mb-6">Filters</h2>

            <div className="space-y-6">
                {/* Categories */}
                <div>
                    <h3 className="font-semibold mb-3 text-sm uppercase text-muted-foreground">
                        Categories
                    </h3>
                    <div className="space-y-3">
                        {categories.map((category) => (
                            <div key={category} className="flex items-center space-x-2">
                                <Checkbox
                                    id={category}
                                    checked={selectedCategories.includes(category)}
                                    onCheckedChange={() => onCategoryChange(category)}
                                />
                                <Label htmlFor={category} className="text-sm font-normal cursor-pointer">
                                    {category}
                                </Label>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Price Range */}
                <div>
                    <h3 className="font-semibold mb-3 text-sm uppercase text-muted-foreground">
                        Price Range
                    </h3>
                    <div className="space-y-4">
                        <Slider
                            value={priceRange}
                            onValueChange={onPriceRangeChange}
                            max={maxPrice}
                            step={5}
                            className="w-full"
                        />
                        <div className="flex justify-between text-sm text-muted-foreground">
                            <span>${priceRange[0]}</span>
                            <span>${priceRange[1]}</span>
                        </div>
                    </div>
                </div>

                {/* Ratings */}
                <div>
                    <h3 className="font-semibold mb-3 text-sm uppercase text-muted-foreground">
                        Rating
                    </h3>
                    <div className="space-y-3">
                        {ratings.map((rating) => (
                            <div key={rating} className="flex items-center space-x-2">
                                <Checkbox
                                    id={`rating-${rating}`}
                                    checked={selectedRatings.includes(rating)}
                                    onCheckedChange={() => onRatingChange(rating)}
                                />
                                <Label htmlFor={`rating-${rating}`} className="text-sm font-normal cursor-pointer flex items-center">
                                    {"⭐".repeat(rating)}
                                    <span className="ml-1 text-muted-foreground">& up</span>
                                </Label>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default FilterSidebar;
