"use client";
import React from "react";

const videos = [
    {
        id: 1,
        src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        title: "Cotton Curtains Combo",
        price: "₹2,599",
        oldPrice: "₹4,999",
    },
    {
        id: 2,
        src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        title: "Gold Foil Printed 80–85% Blackout Curtains",
        price: "₹779",
        oldPrice: "₹1,999",
    },
    {
        id: 3,
        src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        title: "Divine 100% Cotton Bedsheet",
        price: "₹799",
        oldPrice: "₹1,499",
    },
    {
        id: 4,
        src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
        title: "The Atelier – Natural Linen Curtain",
        price: "₹2,299",
        oldPrice: "₹4,499",
    },
    {
        id: 5,
        src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        title: "Printed Sheer Linen",
        price: "₹1,359",
        oldPrice: "₹2,899",
    },
    {
        id: 6,
        src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
        title: "Premium 100% Cotton Curtain",
        price: "₹799",
        oldPrice: "₹1,999",
    },
];

const FeaturedVideos = () => {
    return (
        <section className="w-full py-8 bg-gray-50">
            <h2 className="text-2xl font-semibold text-center mb-6">
                Get Festive Ready
            </h2>

            {/* Horizontal scroll list */}
            <div className="flex gap-4 overflow-x-auto scrollbar-hide px-4">
                {videos.map((video) => (
                    <div
                        key={video.id}
                        className="flex-none w-[230px] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-all duration-300"
                    >
                        <div className="relative w-full h-[230px] overflow-hidden">
                            <video
                                src={video.src}
                                className="w-full h-full object-cover"
                                autoPlay
                                loop
                                muted
                                playsInline
                            />
                        </div>

                        <div className="p-3">
                            <p className="text-sm font-medium text-gray-800 line-clamp-2">
                                {video.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-sm">
                                <span className="font-semibold text-gray-900">{video.price}</span>
                                <span className="line-through text-gray-400">{video.oldPrice}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default FeaturedVideos;
