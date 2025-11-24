"use client";

import { useEffect } from "react";
import api from "../services/api";

export default function FaviconUpdater() {
    useEffect(() => {
        const updateFavicon = async () => {
            try {
                const res = await api.get("/favicons");
                const data = res.data?.data;
                const faviconData = Array.isArray(data) ? data[0] : data;
                if (!faviconData) return;

                // Update document title
                document.title = faviconData.title || "E-Shop";

                const baseUrl = window.location.origin;

                // Update or create standard favicon
                let link = document.querySelector("link[rel*='icon']");
                if (!link) {
                    link = document.createElement("link");
                    link.rel = "icon";
                    link.type = "image/png";
                    document.head.appendChild(link);
                }
                link.href = faviconData.faviconUrl.startsWith("http")
                    ? faviconData.faviconUrl
                    : `${baseUrl}${faviconData.faviconUrl}`;

                // Update or create Apple touch icon
                let appleLink = document.querySelector("link[rel='apple-touch-icon']");
                if (!appleLink) {
                    appleLink = document.createElement("link");
                    appleLink.rel = "apple-touch-icon";
                    document.head.appendChild(appleLink);
                }
                appleLink.sizes = "180x180";
                appleLink.href = faviconData.faviconUrl.startsWith("http")
                    ? faviconData.faviconUrl
                    : `${baseUrl}${faviconData.faviconUrl}`;

                // ✅ Update meta keywords dynamically
                let keywordsMeta = document.querySelector("meta[name='keywords']");
                if (!keywordsMeta) {
                    keywordsMeta = document.createElement("meta");
                    keywordsMeta.name = "keywords";
                    document.head.appendChild(keywordsMeta);
                }
                keywordsMeta.content = faviconData.keywords?.join(", ") || "e-shop, online store";

            } catch (err) {
                console.error("Failed to update favicon:", err);
            }
        };

        updateFavicon();
        const interval = setInterval(updateFavicon, 60000); // refresh every minute
        return () => clearInterval(interval);
    }, []);

    return null;
}
