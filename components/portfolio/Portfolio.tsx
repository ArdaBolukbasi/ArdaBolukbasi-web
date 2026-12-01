"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Code2, ImageIcon, X, ZoomIn } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { crowResults, crowSteps, isCrowProject, isCVAnalysisProject, portfolioProjects, type Design } from "@/data/portfolio";
import { usePortfolioContent } from "@/lib/use-portfolio-content";
import type { PortfolioVideo } from "@/types/video";
import { cvHrefFor } from "@/lib/portfolio-settings";
import type { Project } from "@/types/project";
import { initialCertificates, type Certificate } from "@/types/certificate";
import { PortfolioDemo, type PortfolioDetail } from "./Hero";
import { PortfolioIdentityProvider } from "./PortfolioIdentity";
import "./portfolio.css";
import "./art-direction.css";
import "./desktop-extras.css";
import "./desktop-games.css";
import "./phone-home.css";
import "./desk-cat.css";
import "./print-portfolio.css";
import "./desktop-videos.css";

const categories: Record<string, string> = {
    "All": "projects.all",
    "Web Development": "projects.webDevelopment",
    "Mobile App": "projects.mobileApp",
    "Tools": "projects.tools",
};

export function LanguageControl() {
    const { language, setLanguage } = useLanguage();
    return (
        <div className="portfolio-language" role="group" aria-label={language === "tr" ? "Site dili" : "Site language"}>
            <button type="button" lang="en" aria-label="English" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
            <button type="button" lang="tr" aria-label="Türkçe" aria-pressed={language === "tr"} onClick={() => setLanguage("tr")}>TR</button>
        </div>
    );
}

function ProjectArt({ project, className }: { project: Project; className?: string }) {
    const image = project.image;
    return (
        <div className={`project-art ${isCrowProject(project) ? "project-art-crow" : ""} ${isCVAnalysisProject(project) ? "project-art-cv" : ""} ${className ?? ""}`} aria-hidden="true">
            {image
                ? <Image src={image} alt="" fill sizes="(max-width: 680px) 90vw, (max-width: 1050px) 50vw, 620px" />
                : <Code2 size={44} strokeWidth={1.15} />}
        </div>
    );
}

function ProjectGallery({ screenshots, tr }: { screenshots: string[]; tr: boolean }) {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
    const [failedSources, setFailedSources] = useState(() => new Set<string>());
    const preview = useRef<HTMLButtonElement>(null);
    const thumbnails = useRef<HTMLDivElement>(null);
    const opener = useRef<HTMLButtonElement>(null);
    const selectedSource = selectedIndex === null ? undefined : screenshots[selectedIndex];
    const label = (index: number) => `${tr ? "Proje görseli" : "Project screenshot"} ${index + 1}`;
    const unavailable = tr ? "Görsel yüklenemedi." : "The image couldn't be loaded.";

    function closePreview() {
        setSelectedIndex(null);
        (opener.current ?? thumbnails.current?.querySelector("button"))?.focus();
    }

    function openPreview(index: number, button: HTMLButtonElement) {
        if (index === selectedIndex) {
            closePreview();
            return;
        }
        opener.current = button;
        setSelectedIndex(index);
        requestAnimationFrame(() => preview.current?.focus());
    }

    function markUnavailable(src: string) {
        setFailedSources((current) => current.has(src) ? current : new Set([...current, src]));
    }

    return <section className="detail-gallery" aria-label={tr ? "Proje galerisi" : "Project gallery"} onKeyDown={(event) => {
        if (event.key === "Escape" && selectedSource) {
            event.preventDefault();
            closePreview();
        }
    }}>
        <h3>{tr ? "Galeri" : "Gallery"} <span>{screenshots.length}</span></h3>
        {selectedSource && selectedIndex !== null && <figure className="detail-gallery-preview" id="portfolio-gallery-preview">
            <figcaption>
                {label(selectedIndex)}
                <button ref={preview} type="button" aria-label={tr ? "Görseli kapat" : "Close screenshot"} onClick={closePreview}><X size={18} aria-hidden="true" /></button>
            </figcaption>
            {failedSources.has(selectedSource)
                ? <p role="status">{unavailable}</p>
                : <Image src={selectedSource} width={1200} height={800} alt={label(selectedIndex)} onError={() => markUnavailable(selectedSource)} />}
        </figure>}
        <div className="detail-gallery-grid" ref={thumbnails}>
            {screenshots.map((src, index) => <button key={index} type="button" aria-label={label(index)}
                aria-expanded={selectedIndex === index} aria-controls={selectedIndex === index ? "portfolio-gallery-preview" : undefined}
                onClick={(event) => openPreview(index, event.currentTarget)}>
                {failedSources.has(src)
                    ? <ImageIcon size={25} aria-hidden="true" />
                    : <Image src={src} fill sizes="(max-width: 540px) 28vw, 155px" alt="" onError={() => markUnavailable(src)} />}
                <span className="detail-gallery-zoom"><ZoomIn size={15} aria-hidden="true" /></span>
            </button>)}
        </div>
    </section>;
}

function ProjectDetails({ project }: { project: Project }) {
    const { language, t } = useLanguage();
    const tr = language === "tr";
    const isCrow = isCrowProject(project);
    const title = tr ? project.title_tr || project.title : project.title;
    const screenshots = (project.gallery ?? []).map((src) => src.trim()).filter(Boolean);

    return (
        <>
            <p className="portfolio-kicker">{t(categories[project.category] ?? project.category)}</p>
            <h2 id="portfolio-detail-title">{title}</h2>
            <p className="detail-lede">{tr ? project.description_tr || project.description : project.description}</p>
            <TagList items={project.technologies ?? []} label={t("projects.technologies")} />
            {isCrow ? (
                <>
                    {project.image && <figure className="detail-figure">
                        <Image src={project.image} width={1400} height={875} alt={title} />
                    </figure>}
                    <h3>{tr ? "Bağlantıdan kanıta" : "From link to evidence"}</h3>
                    <ol className="detail-workflow">
                        {crowSteps.map((step) => <li key={step.en}><strong>{tr ? step.tr : step.en}</strong><span>{tr ? step.trDetail : step.enDetail}</span></li>)}
                    </ol>
                    <h3>{tr ? "Turkuvaz Medya stajı · Takvim çalışması" : "Turkuvaz Media internship · Takvim audit"}</h3>
                    <p>{tr
                        ? "Takvim’in sitemap ve arşiv sayfalarındaki bağlantıları denetledim. Kırık bağlantıların hangi sayfada ve nerede göründüğünü ekran görüntüleriyle belgeledim."
                        : "I audited links across Takvim’s sitemap and archive pages and used screenshots to document where broken links appeared on their source pages."}</p>
                    <dl className="detail-metrics">
                        {crowResults.map((stat) => <div key={stat.en}><dt>{tr ? stat.tr : stat.en}</dt><dd>{stat.value}</dd></div>)}
                    </dl>
                </>
            ) : (
                <ProjectArt project={project} className="detail-project-art" />
            )}
            {(project.demoUrl || project.githubUrl) && <div className="detail-actions">
                        {project.demoUrl && <a className="portfolio-button" href={project.demoUrl} target="_blank" rel="noreferrer">{t("projects.liveDemo")}</a>}
                        {project.githubUrl && <a className="text-link" href={project.githubUrl} target="_blank" rel="noreferrer">{t("projects.sourceCode")}</a>}
            </div>}
            {screenshots.length > 0 && <ProjectGallery screenshots={screenshots} tr={tr} />}
        </>
    );
}

function postDate(date: string, language: "en" | "tr") {
    const value = new Date(date);
    return Number.isNaN(value.getTime()) ? date : new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(value);
}

const issuerLogos = new Set(initialCertificates.map((item) => item.image));

function CertificateDetails({ certificate }: { certificate: Certificate }) {
    const { language, t } = useLanguage();
    const tr = language === "tr";
    const title = tr ? certificate.title_tr || certificate.title : certificate.title;
    const images = [...new Set([certificate.image, ...(certificate.gallery ?? [])])]
        .filter((image) => image && !issuerLogos.has(image) && !/(?:^|[/_-])logo(?:[._-]|$)/i.test(image.split(/[?#]/)[0]));
    return (
        <>
            <p className="portfolio-kicker">{tr ? certificate.issuer_tr || certificate.issuer : certificate.issuer}</p>
            <h2 id="portfolio-detail-title">{title}</h2>
            <p className="detail-lede">{tr ? certificate.date_tr || certificate.date : certificate.date}</p>
            {images.map((image, index) => (
                <figure className="detail-certificate" key={`${image}-${index}`}>
                    <Image src={image} width={1200} height={850} sizes="(max-width: 900px) 85vw, 774px" alt={images.length === 1 ? title : `${title} · ${index + 1}/${images.length}`} />
                </figure>
            ))}
            {certificate.credentialUrl && <a className="portfolio-button detail-credential-link" href={certificate.credentialUrl} target="_blank" rel="noreferrer">{t("certificates.viewCredential")} <ArrowUpRight size={16} aria-hidden="true" /></a>}
            {!images.length && !certificate.credentialUrl && <p>{tr ? "Bu belge için önizleme bulunmuyor." : "A preview is unavailable for this certificate."}</p>}
        </>
    );
}

function TagList({ items, label }: { items: string[]; label: string }) {
    if (!items.length) return null;
    return <ul className="portfolio-tags" aria-label={label}>{items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>;
}

function DetailContent({ detail, projects }: { detail: PortfolioDetail; projects: Project[] }) {
    const { language } = useLanguage();
    const tr = language === "tr";
    if (detail.type === "project") {
        const project = projects.find((item) => item.id === detail.item.id) ?? detail.item;
        return <ProjectDetails key={project.id} project={project} />;
    }
    if (detail.type === "certificate") return <CertificateDetails certificate={detail.item} />;
    return <>
        <p className="portfolio-kicker">{postDate(detail.item.date, language)}</p>
        <h2 id="portfolio-detail-title">{tr ? detail.item.title_tr || detail.item.title : detail.item.title}</h2>
        <p className="detail-lede">{tr ? detail.item.excerpt_tr || detail.item.excerpt : detail.item.excerpt}</p>
        <div className="detail-post">{(tr ? detail.item.content_tr || detail.item.content : detail.item.content).split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
    </>;
}

function ProjectStepper({ index, count, move }: { index: number; count: number; move: (offset: number) => void }) {
    const { language } = useLanguage();
    const tr = language === "tr";
    if (index < 0) return null;
    return <nav className="detail-project-nav" aria-label={tr ? "Projeler arasında gezin" : "Browse projects"}>
        <button type="button" aria-label={tr ? "Önceki proje" : "Previous project"} disabled={index === 0} onClick={() => move(-1)}><ArrowLeft size={18} aria-hidden="true" /></button>
        <span aria-live="polite">{index + 1} / {count}</span>
        <button type="button" aria-label={tr ? "Sonraki proje" : "Next project"} disabled={index === count - 1} onClick={() => move(1)}><ArrowRight size={18} aria-hidden="true" /></button>
    </nav>;
}

export function Portfolio({ design, videos }: { design: Design; videos: PortfolioVideo[] }) {
    const { language, t } = useLanguage();
    const tr = language === "tr";
    const { projects, certificates, posts, settings, cvDocuments, videos: managedVideos } = usePortfolioContent();
    const cvHref = cvHrefFor(language, settings, cvDocuments);
    const isEmbeddedCV = cvHref.startsWith("data:application/pdf;base64,");
    const cvLink = isEmbeddedCV
        ? { href: cvHref, download: `Arda-Bolukbasi-CV-${language}.pdf` }
        : { href: cvHref, target: "_blank", rel: "noreferrer" };
    const [detail, setDetail] = useState<PortfolioDetail | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const desktop = design === "console";

    const allProjects = portfolioProjects(projects, settings.crowHidden);
    const highlights = [...allProjects.filter((project) => project.featured), ...allProjects.filter((project) => !project.featured)].slice(0, 4);
    const projectIndex = detail?.type === "project" ? allProjects.findIndex((item) => item.id === detail.item.id) : -1;

    function moveProject(offset: number) {
        const item = projectIndex >= 0 ? allProjects[projectIndex + offset] : undefined;
        const element = dialog.current;
        if (!item || !element?.open) return;
        setDetail({ type: "project", item });
        element.scrollTo({ top: 0 });
    }

    function openDetail(item: PortfolioDetail) {
        const element = dialog.current;
        if (!element || element.open) return;
        setDetail(item);
        requestAnimationFrame(() => {
            if (element.isConnected && !element.open) {
                element.showModal();
                element.scrollTo({ top: 0 });
            }
        });
    }

    return (
        <PortfolioIdentityProvider settings={settings}><div className={`portfolio theme-${design}`} id="top">
            <a className="portfolio-skip" href="#main-content">{tr ? "İçeriğe geç" : "Skip to content"}</a>
            <main id="main-content" tabIndex={-1}>
                <PortfolioDemo design={design} projects={allProjects} highlights={highlights} posts={posts} certificates={certificates}
                    videos={[...new Map([...videos, ...managedVideos].map((video) => [video.src, video])).values()]}
                    cvLink={cvLink} cvLabel={t(isEmbeddedCV ? "cv.download" : "nav.viewCv")} languageControl={<LanguageControl />}
                    openProject={(item) => openDetail({ type: "project", item })} openPost={(item) => openDetail({ type: "post", item })}
                    openCertificate={(item) => openDetail({ type: "certificate", item })}
                    renderDetail={(windowDetail, openProject) => {
                        const index = windowDetail.type === "project" ? allProjects.findIndex(({ id }) => id === windowDetail.item.id) : -1;
                        return <div className="detail-content desktop-detail-content">
                            <ProjectStepper index={index} count={allProjects.length} move={(offset) => {
                                const next = allProjects[index + offset];
                                if (next) openProject(next);
                            }} />
                            <DetailContent detail={windowDetail} projects={allProjects} />
                        </div>;
                    }} />
            </main>
            <dialog ref={dialog} className="portfolio-dialog" data-desktop={desktop} aria-labelledby="portfolio-detail-title" onClose={() => setDetail(null)}
                onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
                {detail && <>
                    {(desktop || detail.type === "project") && <div className="desktop-detail-bar">
                        <span className="detail-bar-label">{detail.type === "project" ? (tr ? "Projeler" : "Projects") : (tr ? "Ayrıntılar" : "Details")}</span>
                        <ProjectStepper index={projectIndex} count={allProjects.length} move={moveProject} />
                        <form method="dialog"><button aria-label={tr ? "Kapat" : "Close"}><X size={20} aria-hidden="true" /></button></form>
                    </div>}
                    <div className="detail-content">
                    {!desktop && detail.type !== "project" && <form method="dialog" className="detail-close"><button aria-label={tr ? "Kapat" : "Close"}><X size={22} aria-hidden="true" /></button></form>}
                    <DetailContent detail={detail} projects={allProjects} />
                    </div>
                </>}
            </dialog>
        </div></PortfolioIdentityProvider>
    );
}
