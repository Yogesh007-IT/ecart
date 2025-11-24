"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import api from "../services/api";

import { Open_Sans } from "next/font/google";

// Load Open Sans
const openSans = Open_Sans({
    subsets: ["latin"],
    weight: ["400", "600", "700"],
    variable: "--font-open-sans",
});

const HeroCarousel = () => {
    const [slides, setSlides] = useState([]);
    const [currentSlide, setCurrentSlide] = useState(0);

    // Fetch slides from API
    const fetchSlides = async () => {
        try {
            const res = await api.get("/slides");
            setSlides(res.data);
        } catch (err) {
            console.error("Failed to fetch slides:", err);
        }
    };

    useEffect(() => {
        fetchSlides();
    }, []);

    // Auto slide
    useEffect(() => {
        if (!slides.length) return;
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000); // 5000ms = 5 seconds
        return () => clearInterval(timer);
    }, [slides]);


    const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
    const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

    if (!slides.length) return <div className="p-6 text-center">Loading slides...</div>;

    return (
        <div
            className={`relative w-full h-[400px] md:h-[500px] overflow-hidden rounded-lg ${openSans.className}`}
        >
            {slides.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ${
                        index === currentSlide ? "opacity-100" : "opacity-0"
                    }`}
                >
                    {slide.type === "image" ? (
                        <img
                            src={slide.media_url}
                            alt={slide.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <video
                            src={slide.media_url}
                            className="w-full h-full object-cover"
                            autoPlay
                            loop
                            muted
                        />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center">
                        <div className="container mx-auto px-4">
                            <div className="max-w-xl text-white">
                                <h2 className="text-4xl md:text-6xl font-bold mb-4 animate-fade-in">
                                    {slide.title}
                                </h2>
                                <p className="text-xl md:text-2xl mb-8 animate-fade-in">
                                    {slide.subtitle}
                                </p>
                                <button className="px-8 py-3 bg-primary hover:bg-primary-dark text-primary-foreground rounded-lg font-semibold transition-all hover:scale-105">
                                    Shop Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            {/* Navigation */}
            <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/30 backdrop-blur-sm hover:bg-white/50 transition-all"
            >
                <ChevronLeft className="h-6 w-6 text-white" />
            </button>
            <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/30 backdrop-blur-sm hover:bg-white/50 transition-all"
            >
                <ChevronRight className="h-6 w-6 text-white" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        className={`w-2 h-2 rounded-full transition-all ${
                            index === currentSlide ? "bg-white w-8" : "bg-white/50"
                        }`}
                    />
                ))}
            </div>
        </div>
    );
};

export default HeroCarousel;
