"use client";

import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { designs, profile, type Design } from "@/data/portfolio";
import { LanguageControl } from "./Portfolio";
import "./design-gallery.css";

function DesignPreview({ design }: { design: Design }) {
    const crowArt = <Image src="/portfolio/crow-mark.webp" alt="" width={860} height={860} />;
    const fieldArt = <Image src="/portfolio/field-cover.webp" alt="" width={1305} height={324} />;
    const portrait = <Image src="/portfolio/arda.webp" width={283} height={283} alt="" />;

    return <div className={`design-preview preview-${design}`} aria-hidden="true">
        {design === "editorial" && <div className="mini-newspaper"><b>Bölükbaşı Gazetesi</b><div><span /><Image src="/portfolio/crow-board.webp" alt="" width={1400} height={875} /><span /></div></div>}
        {design === "console" && <div className="mini-desktop"><div><i /><i /><i /></div><div className="mini-window"><b>Projects</b><div>{crowArt}{fieldArt}<i /></div></div><div className="mini-desk-card">{portrait}</div></div>}
        {design === "blueprint" && <div className="mini-map"><i /><span /><span /><span /></div>}
        {design === "studio" && <div className="mini-sheet"><div>{crowArt}</div><div>{fieldArt}</div><div><Image src="/portfolio/cv-analysis.webp" alt="" width={715} height={983} /></div></div>}
        {design === "offset" && <div className="mini-offset"><b>Arda<br /><i>Bölükbaşı.</i></b><div>{portrait}</div></div>}
    </div>;
}

export function DesignGallery() {
    const { language } = useLanguage();
    const tr = language === "tr";

    return (
        <div className="design-gallery">
            <header className="design-gallery-header portfolio-shell">
                <Link href="/" className="portfolio-brand" aria-label={profile.name}><span>AB<span>.</span></span><span className="brand-name">{profile.name}</span></Link>
                <div className="portfolio-header-actions"><Link className="text-link" href="/">{tr ? "Ana portfolyo" : "Main portfolio"}</Link><LanguageControl /></div>
            </header>
            <main className="portfolio-shell design-gallery-main">
                <div className="design-gallery-intro"><h1>{tr ? "Portfolyo demoları" : "Portfolio demos"}</h1></div>
                <div className="design-gallery-grid">
                    {designs.map((design) => (
                        <Link key={design.id} href={`/tasarimlar/${design.id}`} className="design-card">
                            <DesignPreview design={design.id} />
                            <div className="design-card-copy">
                                <div><h2>{design.name}</h2><p>{design[language]}</p></div>
                                <span className="design-open" aria-hidden="true"><Play size={17} fill="currentColor" /></span>
                            </div>
                        </Link>
                    ))}
                </div>
            </main>
        </div>
    );
}
