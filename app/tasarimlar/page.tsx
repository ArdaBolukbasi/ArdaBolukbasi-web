import type { Metadata } from "next";
import { DesignGallery } from "@/components/portfolio/DesignGallery";

export const metadata: Metadata = {
    title: "Portfolio Designs · Arda Bölükbaşı",
    robots: { index: false, follow: true },
};

export default function DesignGalleryPage() {
    return <DesignGallery />;
}
