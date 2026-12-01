import Image from "next/image";
import { useState, type AnchorHTMLAttributes } from "react";
import { ExternalLink, FileText, Github, GraduationCap, Linkedin, Mail, MapPin, ScanLine } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { isCVAnalysisProject, profile as bundledProfile } from "@/data/portfolio";
import type { Project } from "@/types/project";
import { usePortfolioIdentity } from "./PortfolioIdentity";

const programmingLanguages = new Set(["c#", "python", "javascript", "typescript", "sql", "java", "dart", "go", "c++", "c", "php", "bash", "kotlin", "swift", "rust"]);

export function DesktopProfile({ openCV }: { openCV: () => void }) {
    const { language } = useLanguage();
    const { profile } = usePortfolioIdentity();
    const tr = language === "tr";
    const copy = profile[language];
    const [detailed, setDetailed] = useState(false);
    const groups = [
        { label: tr ? "Diller" : "Languages", items: profile.stack.filter((item) => programmingLanguages.has(item.trim().toLowerCase())) },
        { label: tr ? "Araçlar ve teknolojiler" : "Tools and technologies", items: profile.stack.filter((item) => !programmingLanguages.has(item.trim().toLowerCase())) },
    ];
    return <div className="desk-profile">
        <header className="desk-profile-header">
            {profile.photo && <Image src={profile.photo} alt={profile.name} width={144} height={144} className="desk-profile-portrait" />}
            <div>
                <h2>{profile.name}</h2>
                {copy.role && <p>{copy.role}</p>}
                {copy.location && <p className="desk-profile-location"><MapPin size={15} aria-hidden="true" />{copy.location}</p>}
                <nav className="desk-profile-links" aria-label={tr ? "Profil bağlantıları" : "Profile links"}>
                    {profile.github && <a className="desk-action" href={profile.github} target="_blank" rel="noreferrer"><Github size={15} aria-hidden="true" />GitHub</a>}
                    {profile.linkedin && <a className="desk-action" href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin size={15} aria-hidden="true" />LinkedIn</a>}
                    <button type="button" className="desk-action" onClick={openCV}><FileText size={15} aria-hidden="true" />CV</button>
                </nav>
            </div>
        </header>
        <section className="desk-profile-about">
            <div>
                <h3>{tr ? "Hakkımda" : "About me"}</h3>
                <div className="desk-profile-switch" role="group" aria-label={tr ? "Biyografi görünümü" : "Biography view"}>
                    <button type="button" aria-pressed={!detailed} onClick={() => setDetailed(false)}>{tr ? "Kısa" : "Brief"}</button>
                    <button type="button" aria-pressed={detailed} onClick={() => setDetailed(true)}>{tr ? "Detaylı" : "Detailed"}</button>
                </div>
            </div>
            {copy.bio && <p>{copy.bio}</p>}
            {detailed && <p className="desk-profile-experience"><strong>{tr ? "Turkuvaz Medya · BT stajı" : "Turkuvaz Media · IT internship"}</strong>
                {tr ? "Takvim'deki kırık bağlantıları, kaynak sayfaları ve ekran görüntüleriyle belgeledim. Bu iş akışını Crow'da bir araya getirdim."
                    : "I documented broken links on Takvim with their source pages and screenshots, then brought that workflow together in Crow."}
            </p>}
        </section>
        {profile.stack.length > 0 && <div className="desk-profile-stack">
            {groups.filter(({ items }) => items.length > 0).map(({ label, items }) => <section key={label}>
                <h3>{label} <small>{items.length}</small></h3>
                <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>)}
        </div>}
        <section className="desk-profile-education">
            <h3>{tr ? "Eğitim" : "Education"}</h3>
            <div><GraduationCap size={21} aria-hidden="true" /><p>
                <strong>{tr ? "İstanbul Aydın Üniversitesi" : "Istanbul Aydın University"}</strong>
                <span>{tr ? "Yazılım Geliştirme · Lisans (İngilizce)" : "Software Development · Bachelor's degree (English)"}</span>
            </p></div>
        </section>
    </div>;
}

export function DesktopCV({ cvLink }: { cvLink: AnchorHTMLAttributes<HTMLAnchorElement> }) {
    const { language } = useLanguage();
    const tr = language === "tr";
    const { profile } = usePortfolioIdentity();
    const [zoom, setZoom] = useState(false);
    const label = tr ? `${profile.name} özgeçmişi` : `${profile.name} résumé`;
    const bundled = cvLink.href === bundledProfile.cv[language].href;
    return <div className="desk-cv">
        <div className="desk-cv-tools">
            <span><FileText size={16} aria-hidden="true" />{tr ? "Türkçe PDF" : "English PDF"}</span>
            <div>
                {bundled && <button type="button" aria-pressed={zoom} onClick={() => setZoom((value) => !value)}>{zoom ? (tr ? "Sayfaya sığdır" : "Fit page") : (tr ? "Büyüt" : "Zoom in")}</button>}
                <a {...cvLink}>{cvLink.download ? (tr ? "PDF’yi indir" : "Download PDF") : (tr ? "PDF’yi aç" : "Open PDF")} <ExternalLink size={14} aria-hidden="true" /></a>
            </div>
        </div>
        {bundled ? <div className="desk-cv-document" tabIndex={0} role="region" aria-label={label}>
            <Image key={language} className="desk-cv-page" data-zoom={zoom} src={`/portfolio/cv-preview-${language}.webp`} width={1260} height={1782} alt={label} sizes="(max-width: 700px) 92vw, 680px" />
        </div> : <iframe className="desk-cv-frame" src={cvLink.href} title={label} />}
    </div>;
}

export function DesktopQuickLook({ highlights, openProject, openCV, openContact }: {
    highlights: Project[];
    openProject: (project: Project) => void;
    openCV: () => void;
    openContact: () => void;
}) {
    const { language } = useLanguage();
    const { profile } = usePortfolioIdentity();
    const tr = language === "tr";
    const first = highlights[0];
    const second = highlights.find((project) => project !== first && isCVAnalysisProject(project)) ?? highlights[1];
    const projects = second ? [first, second] : first ? [first] : [];

    return <div className="desk-quick-look">
        <header className="desk-quick-intro">
            <p className="portfolio-kicker">{profile[language].role}</p>
            <h2>{profile.name}</h2>
            <p>{profile[language].bio}</p>
        </header>
        <section className="desk-quick-experience">
            <ScanLine size={22} aria-hidden="true" />
            <div><h3>{tr ? "Turkuvaz Medya · BT stajı" : "Turkuvaz Media · IT internship"}</h3>
                <p>{tr ? "Takvim’de kırık bağlantıları bulup kaynak sayfaları ve ekran görüntüleriyle belgeledim. Bu iş akışını Crow’da bir araya getirdim." : "I audited broken links on Takvim and documented them with source pages and screenshots. I brought that workflow together in Crow."}</p></div>
        </section>
        <section className="desk-quick-projects">
            <h3>{tr ? "Öne çıkan projeler" : "Featured projects"}</h3>
            <div>{projects.map((project) => <button key={project.id} onClick={() => openProject(project)}>
                <strong>{tr ? project.title_tr || project.title : project.title}</strong><small>{project.technologies?.slice(0, 3).join(" / ")}</small>
            </button>)}</div>
        </section>
        <div className="desk-quick-actions">
            <button className="portfolio-button" onClick={openCV}><FileText size={16} aria-hidden="true" />{tr ? "CV’yi görüntüle" : "View résumé"}</button>
            <button className="text-link" onClick={openContact}><Mail size={16} aria-hidden="true" />{tr ? "İletişim" : "Contact"}</button>
        </div>
    </div>;
}
