import type { Project } from "@/types/project";

export const designs = [
    { id: "editorial", name: "Bölükbaşı Gazetesi", en: "A single newspaper page with a lead story and short project news.", tr: "Manşeti ve kısa proje haberleriyle tek sayfalık bir gazete." },
    { id: "console", name: "Workbench", en: "A desktop with a hanging profile card and a newspaper window.", tr: "Askıda profil kartı ve gazete penceresi olan masaüstü." },
    { id: "blueprint", name: "Switchboard", en: "A project map with selectable nodes and a detail inspector.", tr: "Seçilebilir düğümleri ve detay paneli olan proje haritası." },
    { id: "studio", name: "Contact Sheet", en: "A full-width exhibition of project images.", tr: "Sayfayı kaplayan bir proje görselleri sergisi." },
    { id: "offset", name: "Offset", en: "A scroll-driven project story with layered images and oversized type.", tr: "Büyük tipografi ve kaydırmayla değişen proje görselleri." },
] as const;

export type Design = typeof designs[number]["id"];

export const profile = {
    name: "Arda Bölükbaşı",
    email: "info@ardabolukbasi.com",
    github: "https://github.com/ArdaBolukbasi",
    linkedin: "https://www.linkedin.com/in/ardabolukbasi/",
    cv: {
        en: { href: "/cv-en.pdf", uploadedAt: "2026-11-30T09:47:56.567Z" },
        tr: { href: "/cv-tr.pdf", uploadedAt: "2026-11-30T09:47:33.565Z" },
    },
    stack: ["C#", ".NET", "Python", "FastAPI", "SQL", "JavaScript"],
};

export const crow: Project = {
    id: "crow-case-study",
    title: "Crow",
    category: "Tools",
    image: "/portfolio/crow-board.webp",
    gallery: ["/portfolio/crow-scan.webp"],
    description: "A link auditing platform that scans websites for broken links, captures visual evidence, and gives teams one place to track fixes.",
    description_tr: "Sitelerde kırık bağlantıları bulan, bulguları görsel kanıtla doğrulayan ve ekiplerin düzeltmeleri tek yerden takip etmesini sağlayan bir denetim platformu.",
    technologies: ["Python", "FastAPI", "PostgreSQL", "Playwright"],
    featured: true,
};

export function isCrowProject(project: Pick<Project, "id" | "title" | "caseStudy">) {
    return project.id === crow.id || project.caseStudy === "crow" || project.title?.trim().toLowerCase() === "crow";
}

export function portfolioProjects(projects: Project[], crowHidden = false) {
    const saved = projects.find(isCrowProject);
    if (saved) return projects.filter((project) => !isCrowProject(project) || project.id === saved.id);
    return crowHidden ? projects : [crow, ...projects];
}

export const crowSteps = [
    { en: "Discover", tr: "Keşfet", enDetail: "Sitemap, RSS or URL list", trDetail: "Sitemap, RSS veya URL listesi" },
    { en: "Verify", tr: "Doğrula", enDetail: "HTTP status and source page", trDetail: "HTTP durumu ve kaynak sayfa" },
    { en: "Document", tr: "Belgele", enDetail: "Screenshot and evidence", trDetail: "Ekran görüntüsü ve kanıt" },
] as const;

export const crowResults = [
    { value: "125", en: "Findings reviewed", tr: "İncelenen bulgu" },
    { value: "116", en: "Evidence captures", tr: "Başarılı kanıt kaydı" },
    { value: "0", en: "Processing errors", tr: "İşleme hatası" },
] as const;

export function isEdarchProject(project: Project) {
    return project.id === "1769703997536" || Boolean(project.githubUrl?.includes("/Edarch-Studio") || project.demoUrl?.includes("edarch.studio"));
}

export function isCVAnalysisProject(project: Project) {
    return project.id === "1769703088945" || Boolean(project.githubUrl?.includes("/cvanaliz") || project.demoUrl?.includes("cvanaliz.com.tr"));
}
