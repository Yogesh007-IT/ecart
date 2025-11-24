import "./globals.css";
import ClientLayout from "./ClientLayout"; // ✅ wrap all client components
import FaviconUpdater from "../components/FaviconUpdater"; // ✅ client-side favicon updater
import { getLatestFavicon } from "../services/faviconService";

export default async function RootLayout({ children }) {
    let faviconData = null;

    try {
        faviconData = await getLatestFavicon(); // SSR fallback
    } catch (err) {
        console.error("Failed to load favicon:", err);
    }

    const title = faviconData?.title || "E-Shop";
    const description = faviconData[0].description || "Welcome to our store!";
    const keywords = faviconData?.keywords?.join(", ") || "e-shop, online store";
    const faviconUrl = faviconData?.faviconUrl
        ? `http://localhost:5002${faviconData.faviconUrl}`
        : "/default-favicon.ico";

    return (
        <html lang="en">
        <head>
            <title>{title}</title>
            <meta name="description" content={description} />
            <meta name="keywords" content={keywords} />
            <link rel="icon" href={faviconUrl} type="image/png" />
            <link rel="apple-touch-icon" href={faviconUrl} sizes="180x180" />
        </head>
        <body>
        <ClientLayout>
            {/* ✅ Client-side dynamic favicon updater */}
            <FaviconUpdater />
            {children}
        </ClientLayout>
        </body>
        </html>
    );
}
