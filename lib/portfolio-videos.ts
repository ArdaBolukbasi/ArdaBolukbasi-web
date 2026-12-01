import { existsSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";

import type { PortfolioVideo } from "@/types/video";

export function getPortfolioVideos(): PortfolioVideo[] {
    const folder = join(process.cwd(), "public", "videos");
    if (!existsSync(folder)) return [];

    return readdirSync(folder, { withFileTypes: true })
        .filter((entry) => entry.isFile() && extname(entry.name).toLowerCase() === ".mp4")
        .map(({ name }) => name)
        .sort((a, b) => {
            const priority = Number(b.toLowerCase() === "crow.mp4") - Number(a.toLowerCase() === "crow.mp4");
            return priority || a.localeCompare(b, "tr", { numeric: true });
        })
        .map((name) => {
            const src = `/videos/${encodeURIComponent(name)}`;
            if (name.toLowerCase() === "crow.mp4") {
                return { src, title: { en: "Crow · Project overview", tr: "Crow · Proje tanıtımı" }, poster: "/portfolio/crow-board.webp" };
            }
            const title = name.slice(0, -4);
            return { src, title: { en: title, tr: title } };
        });
}
