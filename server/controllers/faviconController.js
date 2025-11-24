import { db } from "../db/sql.js";
import { favicons } from "../db/schema.js";
import { eq } from "drizzle-orm";
import fs from "fs";
import path from "path";

/**
 * Helper: Get full file URL
 */
const getFullUrl = (req, fileName) => {
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
    return `${baseUrl}/uploads/favicons/${fileName}`;
};

/**
 * @desc Get all favicons
 */
export const getAllFavicons = async (req, res) => {
    try {
        const data = await db.select().from(favicons);
        res.json({ success: true, data });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch favicons" });
    }
};

/**
 * @desc Get favicon by ID
 */
export const getFaviconById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await db.select().from(favicons).where(eq(favicons.id, id));
        if (data.length === 0)
            return res.status(404).json({ success: false, message: "Favicon not found" });
        res.json({ success: true, data: data[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch favicon" });
    }
};

/**
 * @desc Create a new favicon
 */
export const createFavicon = async (req, res) => {
    try {
        const { title, description, keywords } = req.body; // ✅ accept keywords
        const faviconUrl = req.file ? getFullUrl(req, req.file.filename) : null;

        const [newFavicon] = await db
            .insert(favicons)
            .values({
                title,
                description,
                faviconUrl,
                keywords: Array.isArray(keywords) ? keywords : JSON.parse(keywords || "[]"), // ensure array
            })
            .returning();

        res.status(201).json({ success: true, data: newFavicon });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to create favicon" });
    }
};

/**
 * @desc Update an existing favicon
 */
export const updateFavicon = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, keywords } = req.body;

        const existing = await db.select().from(favicons).where(eq(favicons.id, id));
        if (existing.length === 0)
            return res.status(404).json({ success: false, message: "Favicon not found" });

        let faviconUrl = existing[0].faviconUrl;

        if (req.file) {
            // Delete old favicon file
            if (faviconUrl) {
                const oldPath = path.join("uploads/favicons", path.basename(faviconUrl));
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            faviconUrl = getFullUrl(req, req.file.filename);
        }

        const [updated] = await db
            .update(favicons)
            .set({
                title,
                description,
                faviconUrl,
                keywords: Array.isArray(keywords) ? keywords : JSON.parse(keywords || "[]"),
            })
            .where(eq(favicons.id, id))
            .returning();

        res.json({ success: true, data: updated });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to update favicon" });
    }
};

/**
 * @desc Delete favicon
 */
export const deleteFavicon = async (req, res) => {
    try {
        const { id } = req.params;
        const existing = await db.select().from(favicons).where(eq(favicons.id, id));
        if (existing.length === 0)
            return res.status(404).json({ success: false, message: "Favicon not found" });

        const faviconPath = existing[0].faviconUrl
            ? path.join("uploads/favicons", path.basename(existing[0].faviconUrl))
            : null;

        await db.delete(favicons).where(eq(favicons.id, id));

        if (faviconPath && fs.existsSync(faviconPath)) fs.unlinkSync(faviconPath);

        res.json({ success: true, message: "Favicon deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to delete favicon" });
    }
};
