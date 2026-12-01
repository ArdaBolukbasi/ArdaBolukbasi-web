import type { BlogPost } from "@/types/blog";
import type { Certificate } from "@/types/certificate";
import type { Project } from "@/types/project";
import type { ManagedVideo } from "@/types/video";
import type { CVDocuments, PortfolioSettings } from "@/lib/portfolio-settings";

export type PortfolioPreview = {
    settings?: PortfolioSettings;
    cvDocuments?: CVDocuments;
    projects?: Project[];
    certificates?: Certificate[];
    posts?: BlogPost[];
    videos?: ManagedVideo[];
};

const previewKey = "portfolio-admin-preview-v1";

export function localPreviewAvailable() {
    return process.env.NODE_ENV === "development" && typeof window !== "undefined"
        && ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
}

export function readPortfolioPreview(): PortfolioPreview {
    if (!localPreviewAvailable()) return {};
    try {
        const value: unknown = JSON.parse(localStorage.getItem(previewKey) ?? "null");
        return value && typeof value === "object" && !Array.isArray(value) ? value as PortfolioPreview : {};
    } catch {
        return {};
    }
}

export function writePortfolioPreview(change: (current: PortfolioPreview) => PortfolioPreview) {
    if (!localPreviewAvailable()) throw new Error("Local preview unavailable");
    localStorage.setItem(previewKey, JSON.stringify(change(readPortfolioPreview())));
    window.dispatchEvent(new Event(previewKey));
}

export function resetPortfolioPreview() {
    if (!localPreviewAvailable()) throw new Error("Local preview unavailable");
    localStorage.removeItem(previewKey);
    window.dispatchEvent(new Event(previewKey));
}

export function watchPortfolioPreview(update: (preview: PortfolioPreview) => void) {
    const read = () => update(readPortfolioPreview());
    const otherTab = (event: StorageEvent) => { if (event.key === previewKey || event.key === null) read(); };
    if (!localPreviewAvailable()) return () => {};
    window.addEventListener(previewKey, read);
    window.addEventListener("storage", otherTab);
    read();
    return () => {
        window.removeEventListener(previewKey, read);
        window.removeEventListener("storage", otherTab);
    };
}
