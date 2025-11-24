import { db } from "../db/sql.js";
import { heroSlides } from "../db/schema.js";
import fs from "fs";
import path from "path";
import { eq } from "drizzle-orm";


// Helper to generate full URL
const getFullUrl = (req, filePath) => `${req.protocol}://${req.get("host")}${filePath}`;

// GET all slides
export const getSlides = async (req, res) => {
    try {
        const slides = await db.select().from(heroSlides).orderBy(heroSlides.id);
        res.json(slides);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

// GET single slide
export const getSlide = async (req, res) => {
    try {
        const slide = await db
            .select()
            .from(heroSlides)
            .where(heroSlides.id.eq(Number(req.params.id)))
            .limit(1);
        if (!slide.length) return res.status(404).json({ message: "Slide not found" });
        res.json(slide[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

// CREATE slide
export const createSlide = async (req, res) => {
    try {
        const { title, subtitle, type } = req.body;
        if (!req.file) return res.status(400).json({ message: "File is required" });

        const media_url = getFullUrl(req, `/uploads/hero_slides/${req.file.filename}`);

        const [slide] = await db
            .insert(heroSlides)
            .values({ title, subtitle, media_url, type })
            .returning();

        res.json({ message: "Slide created", slide });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Create failed" });
    }
};

// UPDATE slide (title/subtitle/type + optional file)
export const updateSlide = async (req, res) => {
    try {
        const { title, subtitle, type } = req.body;
        const slideId = Number(req.params.id);

        const existingSlide = await db
            .select()
            .from(heroSlides)
            .where(heroSlides.id.eq(slideId))
            .limit(1);

        if (!existingSlide.length) return res.status(404).json({ message: "Slide not found" });

        let media_url = existingSlide[0].media_url;

        // Replace file if uploaded
        if (req.file) {
            // Delete old file
            const oldPath = path.join(process.cwd(), "uploads", "hero_slides", path.basename(media_url));
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);

            media_url = getFullUrl(req, `/uploads/hero_slides/${req.file.filename}`);
        }

        const [updatedSlide] = await db
            .update(heroSlides)
            .set({ title, subtitle, type, media_url })
            .where(heroSlides.id.eq(slideId))
            .returning();

        res.json({ message: "Slide updated", slide: updatedSlide });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Update failed" });
    }
};

// DELETE slide
export const deleteSlide = async (req, res) => {
    try {
        const slideId = Number(req.params.id);

        const existingSlide = await db
            .select()
            .from(heroSlides)
            .where(eq(heroSlides.id, slideId))
            .limit(1);

        if (!existingSlide.length) return res.status(404).json({ message: "Slide not found" });

        // Delete file
        const media_url = existingSlide[0].media_url;
        const filePath = path.join(
            process.cwd(),
            "uploads",
            "hero_slides",
            path.basename(media_url)
        );
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        await db.delete(heroSlides).where(eq(heroSlides.id, slideId));

        res.json({ message: "Slide deleted" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Delete failed" });
    }
};
