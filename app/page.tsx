import type { Metadata } from "next";
import { Portfolio } from "@/components/portfolio/Portfolio";
import { profile } from "@/data/portfolio";
import { getPortfolioVideos } from "@/lib/portfolio-videos";
import { siteUrl } from "@/lib/site-url";

const title = `${profile.name} | Software Developer`;
const description = `${profile.name} is an Istanbul-based software developer focused on backend systems. Explore Crow, CV Analysis, Edarch Studio, and his CV.`;
const portrait = "/portfolio/arda.webp";

export const metadata: Metadata = {
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: {
        type: "website",
        siteName: profile.name,
        url: "/",
        title,
        description,
        images: [{ url: "/portfolio/crow-board.webp", alt: "Crow project by Arda Bölükbaşı" }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/portfolio/crow-board.webp"] },
};

const personId = new URL("#arda-bolukbasi", siteUrl).href;
const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebSite",
            url: siteUrl.href,
            name: profile.name,
            alternateName: "Arda Bolukbasi",
        },
        {
            "@type": "ProfilePage",
            url: siteUrl.href,
            name: title,
            description,
            mainEntity: {
                "@type": "Person",
                "@id": personId,
                name: profile.name,
                alternateName: "Arda Bolukbasi",
                url: siteUrl.href,
                image: new URL(portrait, siteUrl).href,
                jobTitle: "Software Developer",
                sameAs: [profile.github, profile.linkedin],
            },
        },
    ],
};

export default function Home() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
            />
            <Portfolio design="console" videos={getPortfolioVideos()} />
        </>
    );
}
