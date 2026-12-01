import Image from "next/image";
import { Aperture, ArrowRight, Award, Code2, Contact, Download, FileText, Film, FolderOpen, Gamepad2, GitBranch, Github, House, Linkedin, Mail, MapPin, Newspaper, Plus, Radio, ScanLine } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type AnchorHTMLAttributes, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { crow, isCrowProject, isCVAnalysisProject, isEdarchProject, type Design } from "@/data/portfolio";
import type { Project } from "@/types/project";
import type { BlogPost } from "@/types/blog";
import type { PortfolioVideo } from "@/types/video";
import { initialCertificates, type Certificate } from "@/types/certificate";
import { ContactForm } from "./ContactForm";
import { DesktopContact } from "./DesktopContact";
import { DesktopWidgets } from "./DesktopWidgets";
import { DesktopCommandPalette, type DesktopCommand } from "./DesktopCommandPalette";
import { DesktopCV, DesktopProfile, DesktopQuickLook } from "./DesktopPanels";
import { DesktopWindow } from "./DesktopWindow";
import { DesktopGames } from "./DesktopGames";
import { DesktopVideos } from "./DesktopVideos";
import { DeskCat } from "./DeskCat";
import { profileInitials, usePortfolioIdentity } from "./PortfolioIdentity";

export type PortfolioDetail = { type: "project"; item: Project } | { type: "post"; item: BlogPost } | { type: "certificate"; item: Certificate };

export type DemoProps = {
    projects: Project[];
    highlights: Project[];
    posts: BlogPost[];
    certificates: Certificate[];
    videos: PortfolioVideo[];
    cvLink: AnchorHTMLAttributes<HTMLAnchorElement>;
    cvLabel: string;
    languageControl: ReactNode;
    openProject: (project: Project) => void;
    openPost: (post: BlogPost) => void;
    openCertificate: (certificate: Certificate) => void;
    renderDetail: (detail: PortfolioDetail, openProject: (project: Project) => void) => ReactNode;
};

function nameOf(item: Project | BlogPost | Certificate, language: "en" | "tr") {
    return language === "tr" ? item.title_tr || item.title : item.title;
}

function summaryOf(item: Project, language: "en" | "tr") {
    return language === "tr" ? item.description_tr || item.description : item.description;
}

function ProjectImage({ project, lead = false }: { project: Project; lead?: boolean }) {
    return project.image ? <Image src={project.image} alt="" fill priority={lead} sizes="(max-width: 680px) 92vw, 690px" /> : <Code2 size={42} aria-hidden="true" />;
}

function CVLink({ cvLink, cvLabel }: Pick<DemoProps, "cvLink" | "cvLabel">) {
    return <a className="demo-icon-link" {...cvLink} aria-label={cvLabel}><Download size={16} aria-hidden="true" /> CV</a>;
}

function Bio() {
    const { language } = useLanguage();
    const { profile } = usePortfolioIdentity();
    const copy = profile[language];
    return <div className="demo-bio"><Image src={profile.photo} width={283} height={283} alt={profile.name} /><div><strong>{profile.name}</strong><p>{copy.location}</p><p>{copy.bio}</p><ul className="demo-stack">{profile.stack.map((tech) => <li key={tech}>{tech}</li>)}</ul></div></div>;
}

function Connect({ form = false }: { form?: boolean }) {
    const { language } = useLanguage();
    const { profile, contact } = usePortfolioIdentity();
    const copy = contact[language];
    return <div className="demo-connect">{copy.heading && <h2>{copy.heading}</h2>}{copy.intro && <p>{copy.intro}</p>}
        {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
        {(profile.github || profile.linkedin) && <p>
            {profile.github && <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>}{" "}
            {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
        </p>}
        {form && <ContactForm />}
    </div>;
}

function ProjectList({ projects, openProject }: Pick<DemoProps, "projects" | "openProject">) {
    const { language } = useLanguage();
    return <ul className="demo-project-list">{projects.map((project) => <li key={project.id}><button onClick={() => openProject(project)}><FolderOpen size={18} aria-hidden="true" /><span><strong>{nameOf(project, language)}</strong><small>{project.technologies?.slice(0, 3).join(" / ")}</small></span><Plus size={16} aria-hidden="true" /></button></li>)}</ul>;
}

function LibraryEntries({ posts, certificates, openPost, openCertificate }: Pick<DemoProps, "posts" | "certificates" | "openPost" | "openCertificate">) {
    const { language, t } = useLanguage();
    return <div className="demo-library"><div><h3>{language === "tr" ? "Yazılar" : "Writing"}</h3>{posts.map((post) => <button key={post.id} className="text-link" onClick={() => openPost(post)}>{nameOf(post, language)}</button>)}</div>{certificates.length > 0 && <div><h3>{t("certificates.title")}</h3>{certificates.map((certificate) => <button key={certificate.id} className="text-link" onClick={() => openCertificate(certificate)}>{nameOf(certificate, language)}</button>)}</div>}</div>;
}

function CertificateLogo({ certificate }: { certificate: Certificate }) {
    const configuredLogo = initialCertificates.find(({ issuer }) => issuer.toLowerCase() === certificate.issuer.toLowerCase())?.image;
    const logo = configuredLogo || certificate.image;
    const [failedLogo, setFailedLogo] = useState("");
    return <span className="desk-certificate-logo">
        {logo && failedLogo !== logo
            ? <Image src={logo} fill sizes="80px" alt="" onError={() => setFailedLogo(logo)} />
            : <Award size={26} aria-hidden="true" />}
    </span>;
}

function CertificatesWindow({ certificates, openCertificate }: Pick<DemoProps, "certificates" | "openCertificate">) {
    const { language, t } = useLanguage();
    const tr = language === "tr";
    if (!certificates.length) return <p>{tr ? "Henüz sertifika eklenmedi." : "No certificates have been added yet."}</p>;
    return <ul className="desk-certificates" aria-label={t("certificates.title")}>
        {certificates.map((certificate) => <li key={certificate.id}>
            <button onClick={() => openCertificate(certificate)} aria-label={nameOf(certificate, language)}>
                <CertificateLogo certificate={certificate} />
                <span className="desk-certificate-info"><strong>{nameOf(certificate, language)}</strong>
                    <span>{tr ? certificate.issuer_tr || certificate.issuer : certificate.issuer}</span>
                    <small>{tr ? certificate.date_tr || certificate.date : certificate.date}</small>
                </span>
            </button>
        </li>)}
    </ul>;
}

function NewspaperDemo({ embedded = false, ...props }: DemoProps & { embedded?: boolean }) {
    const { language } = useLanguage();
    const { profile } = usePortfolioIdentity();
    const tr = language === "tr";
    const masthead = tr ? "Bölükbaşı Gazetesi" : "The Bölükbaşı Post";
    const editionDate = tr ? "30 Kasım 2026" : "November 30, 2026";
    const Masthead = embedded ? "h2" : "h1";
    const Headline = embedded ? "h3" : "h2";
    const BriefHeading = embedded ? "h4" : "h3";
    const crowProject = props.projects.find(isCrowProject);
    const city = tr ? "İstanbul" : "Istanbul";
    const briefs = [props.projects.find(isCVAnalysisProject), props.projects.find(isEdarchProject)]
        .filter((project): project is Project => project !== undefined);

    return <div className={`newspaper-reader${embedded ? " newspaper-embedded" : ""}`}>
        {!embedded && <div className="newspaper-controls">{props.languageControl}<CVLink {...props} /></div>}
        <article className="newspaper-paper">
            <header className="newspaper-masthead">
                <div className="newspaper-dateline"><span>{city}</span><time dateTime="2026-11-30">{editionDate}</time><span>{tr ? "Sayı 1" : "Issue 1"}</span></div>
                <Masthead className="newspaper-title">{masthead}</Masthead>
            </header>
            <div className="newspaper-front" data-briefs={briefs.length > 0}>
                <article className="newspaper-lead">
                    <p className="newspaper-section-label">{tr ? "Teknoloji" : "Technology"}</p>
                    <Headline>{tr ? "Takvim arşivinde kırık bağlantı mesaisi" : "Tracking broken links in the Takvim archives"}</Headline>
                    <p className="newspaper-deck">{tr ? "Turkuvaz Medya’daki staj çalışmasında 125 bulgu incelendi. Çalışma, düzeltmeleri tek panodan izleyen Crow’a dönüştü." : "An internship audit at Turkuvaz Media reviewed 125 findings and led to Crow, a shared board for tracking fixes."}</p>
                    <p className="newspaper-byline">{profile.name} <span>· {city}</span></p>
                    {crowProject?.image && <figure>
                        <div className="newspaper-lead-photo"><Image src={crowProject.image} alt={nameOf(crowProject, language)} fill sizes="(max-width: 700px) 90vw, 650px" /></div>
                        <figcaption>{tr ? "Crow, kırık bağlantıların belgelenmesini ve düzeltmelerin takip edilmesini sağlıyor." : "Crow helps teams document broken links and track fixes."}</figcaption>
                    </figure>}
                    <div className="newspaper-story-text">
                        <p>{tr ? "Bir haberin içindeki bağlantı 404 hatası verdiğinde, düzeltme için önce bağlantının nerede yayımlandığını bulmak gerekiyor. İnceleme Takvim’in site haritası ve arşiviyle başladı. Kırık adreslerin yanı sıra her bağlantının yer aldığı haber sayfası da kaydedildi." : "When a link in a news story returns a 404, finding where it was published is the first step toward fixing it. The audit began with Takvim’s sitemap and archives. Each broken address was recorded alongside the article that linked to it."}</p>
                        <p>{tr ? "İnceleme sonunda 116 bulgu ekran görüntüsüyle belgelendi. Bu çalışmadan doğan Crow, görsel kanıtı, kaynak sayfayı ve hatalı adresi aynı kayıtta bir araya getiriyor. Ekipler düzeltmenin durumunu bu kayıt üzerinden takip edebiliyor." : "Screenshots documented 116 findings. Crow grew out of the audit and puts the screenshot, source page and broken link in one record. Teams can track the fix from that same record."}</p>
                    </div>
                    {crowProject && <button type="button" className="text-link" onClick={() => props.openProject(crowProject)}>{tr ? "Crow projesini incele" : "Explore the Crow project"} <ArrowRight size={15} aria-hidden="true" /></button>}
                </article>
                {briefs.length > 0 && <aside className="newspaper-briefs" aria-label={tr ? "Kısa haberler" : "News briefs"}>
                    <Headline>{tr ? "Kısa haberler" : "News briefs"}</Headline>
                    {briefs.map((project) => <article key={project.id} data-cover={!!project.image}>
                        {project.image && <div className="newspaper-brief-photo"><Image src={project.image} fill alt="" sizes="(max-width: 700px) 40vw, 220px" /></div>}
                        <BriefHeading><button type="button" onClick={() => props.openProject(project)}>{nameOf(project, language)} <ArrowRight size={13} aria-hidden="true" /></button></BriefHeading>
                        {summaryOf(project, language) && <p>{summaryOf(project, language)}</p>}
                    </article>)}
                </aside>}
            </div>
        </article>
    </div>;
}

const apps = [
    { id: "work", en: "Projects", tr: "Projeler", Icon: FolderOpen },
    { id: "newspaper", en: "Newspaper", tr: "Gazete", Icon: Newspaper },
    { id: "profile", en: "Profile", tr: "Profil", Icon: Contact },
    { id: "certificates", en: "Certificates", tr: "Sertifikalar", Icon: Award },
    { id: "contact", en: "Contact", tr: "İletişim", Icon: Mail },
    { id: "cv", en: "CV", tr: "CV", Icon: FileText, keywords: "resume résumé özgeçmiş pdf" },
    { id: "games", en: "Games", tr: "Oyunlar", Icon: Gamepad2, keywords: "arcade memory reaction hafıza çiftleri bul refleks ışığı yakala" },
    { id: "videos", en: "Videos", tr: "Videolar", Icon: Film, keywords: "mp4 film proje tanıtımı project video" },
    { id: "quick", en: "Quick look", tr: "Hızlı Bakış", Icon: ScanLine, keywords: "özet overview backend .net deneyim experience" },
] as const;

const phoneLayout = "(max-width: 700px)";
type WorkbenchApp = typeof apps[number]["id"];

function watchPhoneLayout(onChange: () => void) {
    const query = window.matchMedia(phoneLayout);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

type DesktopView = { id: WorkbenchApp } | { id: "detail"; detail: PortfolioDetail };
type OpenWindow = DesktopView & { minimized: boolean; cascade: number };

function windowInfo(view: DesktopView, language: "en" | "tr") {
    if (view.id === "detail") {
        const { type } = view.detail;
        const Icon = type === "project" ? FolderOpen : type === "certificate" ? Award : Newspaper;
        return { Icon, title: nameOf(view.detail.item, language), path: type === "project" ? "~/projects" : `~/${type}s` };
    }
    const app = apps.find(({ id }) => id === view.id)!;
    return { Icon: app.Icon, title: app[language], path: view.id === "work" ? "~/projects" : `~/${view.id}` };
}

function Workbench(props: DemoProps) {
    const { language } = useLanguage();
    const { profile } = usePortfolioIdentity();
    const tr = language === "tr";
    const phone = useSyncExternalStore(watchPhoneLayout, () => window.matchMedia(phoneLayout).matches, () => false);
    const [phoneApp, setPhoneApp] = useState<WorkbenchApp | null>(null);
    const [windows, setWindows] = useState<OpenWindow[]>([{ id: "work", minimized: false, cascade: 0 }]);
    const desktop = useRef<HTMLDivElement>(null);
    const workspace = useRef<HTMLDivElement>(null);
    const phoneHome = useRef({ scroll: 0, opener: null as HTMLElement | null });
    const phoneWindow = useRef<HTMLElement>(null);
    const focused = windows.filter(({ minimized }) => !minimized).at(-1);
    const dockWindows = [...windows].sort((a, b) => Math.abs(a.cascade) - Math.abs(b.cascade) || b.cascade - a.cascade || a.id.localeCompare(b.id));
    const active = phone ? phoneApp : focused?.id;
    const current = apps.find((app) => app.id === phoneApp);
    const jobTitle = profile[language].role;
    const crowProject = props.projects.find(isCrowProject);

    useEffect(() => {
        if (!phone && active) workspace.current?.scrollTo({ top: 0 });
    }, [active, phone]);

    function closePhone() {
        setPhoneApp(null);
        requestAnimationFrame(() => {
            if (workspace.current) workspace.current.scrollTop = phoneHome.current.scroll;
            const opener = phoneHome.current.opener;
            const target = opener?.getClientRects().length ? opener : workspace.current?.querySelector<HTMLElement>(".desk-phone-heading");
            target?.focus({ preventScroll: true });
        });
    }

    function openWindow(view: DesktopView) {
        setWindows((currentWindows) => {
            const existing = currentWindows.find(({ id }) => id === view.id);
            const offsets = [0, 1, -1, 2, -2];
            const cascade = existing?.cascade ?? offsets.find((offset) => !currentWindows.some((entry) => entry.cascade === offset)) ?? 0;
            return [...currentWindows.filter(({ id }) => id !== view.id), { ...view, minimized: false, cascade }];
        });
    }

    function activateWindow(id: DesktopView["id"]) {
        setWindows((currentWindows) => {
            const entry = currentWindows.find((view) => view.id === id);
            if (!entry || currentWindows.filter(({ minimized }) => !minimized).at(-1) === entry) return currentWindows;
            return [...currentWindows.filter((view) => view.id !== id), entry];
        });
    }

    function minimizeWindow(id: DesktopView["id"]) {
        setWindows((currentWindows) => currentWindows.map((view) => view.id === id ? { ...view, minimized: true } : view));
        requestAnimationFrame(() => desktop.current?.querySelector<HTMLButtonElement>(`[data-task="${id}"]`)?.focus({ preventScroll: true }));
    }

    function closeWindow(id: DesktopView["id"]) {
        setWindows((currentWindows) => currentWindows.filter((view) => view.id !== id));
        requestAnimationFrame(() => desktop.current?.querySelector<HTMLButtonElement>(`[data-app="${id === "detail" ? "work" : id}"]`)?.focus({ preventScroll: true }));
    }

    function openApp(id: WorkbenchApp) {
        if (phone) {
            if (!phoneApp) {
                phoneHome.current = {
                    scroll: workspace.current?.scrollTop ?? 0,
                    opener: document.activeElement instanceof HTMLElement ? document.activeElement : null,
                };
            }
            setPhoneApp(id);
            requestAnimationFrame(() => phoneWindow.current?.querySelector<HTMLElement>(".desk-phone-title")?.focus({ preventScroll: true }));
        } else {
            openWindow({ id });
        }
    }

    const workbenchProps = {
        ...props,
        openProject: (item: Project) => phone ? props.openProject(item) : openWindow({ id: "detail", detail: { type: "project", item } }),
        openPost: (item: BlogPost) => phone ? props.openPost(item) : openWindow({ id: "detail", detail: { type: "post", item } }),
        openCertificate: (item: Certificate) => phone ? props.openCertificate(item) : openWindow({ id: "detail", detail: { type: "certificate", item } }),
    };

    function appContent(id: WorkbenchApp) {
        switch (id) {
            case "work": return <><p className="desk-path">{tr ? "Masaüstü / Projeler" : "Desktop / Projects"}</p><div className="desk-file-grid">
                {props.projects.map((project) => <button type="button" key={project.id} onClick={() => workbenchProps.openProject(project)}>
                    <span className="desk-file-thumb"><ProjectImage project={project} /></span><strong>{nameOf(project, language)}</strong>
                </button>)}</div></>;
            case "profile": return <DesktopProfile openCV={() => openApp("cv")} />;
            case "certificates": return <CertificatesWindow {...workbenchProps} />;
            case "contact": return <DesktopContact />;
            case "newspaper": return <NewspaperDemo {...workbenchProps} embedded />;
            case "cv": return <DesktopCV cvLink={props.cvLink} />;
            case "games": return <DesktopGames />;
            case "videos": return <DesktopVideos videos={props.videos} />;
            case "quick": return <DesktopQuickLook highlights={props.highlights} openProject={workbenchProps.openProject} openCV={() => openApp("cv")} openContact={() => openApp("contact")} />;
        }
    }

    const commands: DesktopCommand[] = [
        ...apps.map((app) => ({
            id: app.id, label: app[language], keywords: `${app.en} ${app.tr} ${"keywords" in app ? app.keywords : ""}`,
            kind: tr ? "Pencere" : "Window", Icon: app.Icon, run: () => openApp(app.id),
        })),
        ...props.projects.map((project) => ({
            id: `project-${project.id}`, label: nameOf(project, language),
            keywords: [project.title, project.title_tr, project.category, ...(project.technologies ?? [])].filter(Boolean).join(" "),
            kind: tr ? "Proje" : "Project", Icon: Code2, searchOnly: true, run: () => workbenchProps.openProject(project),
        })),
    ];

    return <div ref={desktop} className="desk-shell" data-phone-open={phone && phoneApp !== null}>
        <div ref={workspace} className="desk-workspace">
            <h1 className="desk-phone-heading" tabIndex={-1}>{profile.name}<small>{jobTitle}</small></h1>
            <div className="desk-card-slot"><IdentityCard /></div>
            <DesktopWidgets projectCount={props.projects.length} certificateCount={props.certificates.length}
                openProjects={() => openApp("work")} openCertificates={() => openApp("certificates")}
                openContact={() => openApp("contact")}
                featured={crowProject && { title: nameOf(crowProject, language), summary: summaryOf(crowProject, language), image: <ProjectImage project={crowProject} />,
                    open: () => workbenchProps.openProject(crowProject) }} />
            <div className="desk-icons" role="group" aria-label={phone ? (tr ? "Ana ekran uygulamaları" : "Home screen apps") : (tr ? "Masaüstü uygulamaları" : "Desktop apps")}>
                {apps.filter(({ id }) => id !== "quick").map(({ Icon, ...app }) => <button key={app.id} data-app={app.id} aria-pressed={active === app.id} onClick={() => openApp(app.id)}><span><Icon size={27} aria-hidden="true" /></span>{app[language]}</button>)}
                {profile.github && <a data-app="github" href={profile.github} target="_blank" rel="noreferrer"><span><Github size={26} aria-hidden="true" /></span>GitHub</a>}
                {profile.linkedin && <a data-app="linkedin" href={profile.linkedin} target="_blank" rel="noreferrer"><span><Linkedin size={26} aria-hidden="true" /></span>LinkedIn</a>}
            </div>
            {!phone && <div className="desk-window-layer">
                {dockWindows.map((view) => {
                    const info = windowInfo(view, language);
                    return <DesktopWindow key={view.id} {...info} layer={windows.indexOf(view)} cascade={view.cascade} minimized={view.minimized}
                        focused={focused?.id === view.id} reader={view.id === "newspaper"} activate={() => activateWindow(view.id)}
                        minimize={() => minimizeWindow(view.id)} close={() => closeWindow(view.id)}
                        contentKey={view.id === "detail" ? `${view.detail.type}-${view.detail.item.id}` : undefined}>
                        {view.id === "detail" ? props.renderDetail(view.detail, workbenchProps.openProject) : appContent(view.id)}
                    </DesktopWindow>;
                })}
            </div>}
            {current && phone && <section key={current.id} ref={phoneWindow} className="desk-window" data-reader={phoneApp === "newspaper"} aria-label={current[language]} onKeyDown={(event) => { if (event.key === "Escape" && !event.defaultPrevented) closePhone(); }}>
                <header className="desk-window-title">
                    <h1 className="desk-phone-title" tabIndex={-1}><current.Icon size={21} aria-hidden="true" />{current[language]}</h1>
                </header>
                <div className="desk-window-content">{appContent(current.id)}</div>
            </section>}
        </div>
        <footer className="desk-dock">
            <h1><span className="desk-monogram" aria-hidden="true">{profileInitials(profile.name)}</span><span className="desk-dock-name">{profile.name}<small>{jobTitle}</small></span></h1>
            <button type="button" className="desk-phone-home" onClick={closePhone}><House size={17} aria-hidden="true" />{tr ? "Ana ekran" : "Home screen"}</button>
            <nav className="desk-taskbar" aria-label={tr ? "Açık pencereler" : "Open windows"}>
                {dockWindows.map((view) => {
                    const { Icon, title } = windowInfo(view, language);
                    const selected = focused?.id === view.id;
                    return <button key={view.id} type="button" data-task={view.id} data-minimized={view.minimized}
                        aria-pressed={selected} title={title}
                        onClick={() => selected ? minimizeWindow(view.id) : openWindow(view)}><Icon size={15} aria-hidden="true" /><span>{title}</span></button>;
                })}
            </nav>
            <DeskCat />
            <div className="desk-dock-actions">
                <button type="button" className="desk-dock-action" data-app="quick" aria-pressed={active === "quick"}
                    aria-label={tr ? "Hızlı Bakış" : "Quick look"} onClick={() => openApp("quick")}><ScanLine size={17} aria-hidden="true" /><span>{tr ? "Hızlı Bakış" : "Quick look"}</span></button>
                <DesktopCommandPalette commands={commands} />
                {props.languageControl}
            </div>
        </footer>
    </div>;
}

function Switchboard(props: DemoProps) {
    const { language, t } = useLanguage();
    const { profile } = usePortfolioIdentity();
    const tr = language === "tr";
    const [selected, setSelected] = useState<string | null>(null);
    const nodes = props.highlights.slice(0, 3);
    const project = nodes.find((item) => item.id === selected);
    return <div className="map-shell portfolio-shell">
        <div className="map-intro"><p className="portfolio-kicker"><GitBranch size={19} aria-hidden="true" /> {profile.name}</p><h1>{tr ? "Proje haritası" : "Project map"}</h1><div className="map-tools">{props.languageControl}</div></div>
        <div className="map-workspace">
            <div className="map-canvas" role="group" aria-label={tr ? "Proje düğümleri" : "Project nodes"}>
                <div className="map-path" aria-hidden="true" /><button className="map-origin" aria-pressed={!project} onClick={() => setSelected(null)}><Radio size={21} aria-hidden="true" /><span>{tr ? "Geliştirici" : "Developer"}</span></button>
                <div className="map-nodes">{nodes.map((item) => <button key={item.id} aria-pressed={item.id === project?.id} onClick={() => setSelected(item.id)}><span className="map-node-icon"><ProjectImage project={item} /></span><span>{nameOf(item, language)}</span></button>)}</div>
                <p>{tr ? "Ayrıntılar için bir düğüm seç." : "Select a node to see its details."}</p>
            </div>
            <aside className="map-inspector" key={project?.id ?? "bio"} aria-label={tr ? "Seçim ayrıntıları" : "Selection details"}>
                {project ? <><div className="map-inspector-art"><ProjectImage project={project} /></div><h2>{nameOf(project, language)}</h2><p>{summaryOf(project, language)}</p><button className="portfolio-button" onClick={() => props.openProject(project)}>{t("projects.viewProject")}</button></> : <><Bio /><CVLink {...props} /></>}
            </aside>
        </div>
        <div className="map-bottom"><details><summary>{t("nav.projects")}</summary><ProjectList {...props} /></details><details><summary>{tr ? "Yazılar ve sertifikalar" : "Writing and certificates"}</summary><LibraryEntries {...props} /></details><details><summary>{t("nav.contact")}</summary><Connect form /></details></div>
    </div>;
}

function ContactSheet(props: DemoProps) {
    const { language, t } = useLanguage();
    const { profile } = usePortfolioIdentity();
    const tr = language === "tr";
    const gallery = [...props.highlights, ...props.projects.filter((project) => !props.highlights.some((item) => item.id === project.id))];
    return <div className="sheet-shell">
        <header className="sheet-header"><div><p><Aperture size={18} aria-hidden="true" /> {profile.name} · {tr ? "İstanbul" : "Istanbul"}</p><h1>{tr ? "Proje sergisi" : "Selected work"}</h1></div><div className="sheet-tools">{props.languageControl}</div></header>
        <div className="sheet-grid" id="projects">{gallery.map((project, index) => (
            <button key={project.id} onClick={() => props.openProject(project)} className={`sheet-tile${isCrowProject(project) ? " sheet-crow" : ""}`}>
                <span className="sheet-media"><ProjectImage project={project} lead={index < 2} /></span>
                <span className="sheet-caption"><strong>{nameOf(project, language)}</strong><Plus size={20} aria-hidden="true" /></span>
            </button>
        ))}</div>
        <footer className="sheet-footer" id="about"><Bio /><div><h2>{t("nav.contact")}</h2><Connect /><CVLink {...props} /></div><LibraryEntries {...props} /></footer>
    </div>;
}

function IdentityCard() {
    const { language } = useLanguage();
    const { profile } = usePortfolioIdentity();
    const tr = language === "tr";
    const identity = profile[language];
    const initials = profileInitials(profile.name);
    const contactLinks = [
        { Icon: Mail, href: profile.email ? `mailto:${profile.email}` : "", label: profile.email },
        { Icon: Github, href: profile.github, label: profile.github.replace(/^https?:\/\/(?:www\.)?github\.com\//i, "").replace(/\/$/, "") },
        { Icon: Linkedin, href: profile.linkedin, label: profile.linkedin.replace(/^https?:\/\/(?:www\.)?linkedin\.com\//i, "").replace(/\/$/, "") },
    ].filter(({ href }) => href);
    const [flipped, setFlipped] = useState(false);
    const rope = useRef<HTMLSpanElement>(null);
    const drag = useRef<{ id: number; x: number; y: number; startX: number; startY: number; left: number; right: number; bottom: number } | null>(null);
    const moved = useRef(false);
    const length = useMotionValue(72);
    const x = useSpring(0, { stiffness: 125, damping: 14, mass: 1 });
    const y = useSpring(0, { stiffness: 157, damping: 12, mass: 1 });
    const reducedMotion = useReducedMotion();
    const angle = useTransform(() => Math.atan2(-x.get(), Math.max(8, length.get() + y.get())) * 180 / Math.PI);
    const stretch = useTransform(() => Math.hypot(x.get(), Math.max(8, length.get() + y.get())) / length.get());
    const ropeTransform = useMotionTemplate`rotate(${angle}deg) scaleY(${stretch})`;
    const cardTilt = useTransform(x, [-250, 0, 250], [-13, 0, 13]);

    useEffect(() => {
        const strap = rope.current;
        if (!strap) return;
        const measure = () => length.set(Math.max(8, strap.offsetHeight));
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(strap);
        return () => observer.disconnect();
    }, [length]);

    function returnToRest() {
        if (reducedMotion) {
            x.jump(0);
            y.jump(0);
            return;
        }
        if (Math.abs(y.get()) < 8 && Math.abs(x.get()) > 20) y.jump(Math.min(10, Math.abs(x.get()) * 0.06));
        x.set(0);
        y.set(0);
    }

    return <div className="identity-lanyard">
        <motion.span ref={rope} className="identity-rope" style={{ transform: ropeTransform }} aria-hidden="true" />
        <motion.div className="identity-hanger" style={{ x, y, rotate: reducedMotion ? 0 : cardTilt }}>
        <div className="identity-card" data-flipped={flipped}>
        <button type="button" className="identity-flip" aria-pressed={flipped} aria-label={tr ? `${profile.name} profil kartını çevir` : `Flip profile card for ${profile.name}`}
            onPointerDown={(event) => {
                if (event.button !== 0 || drag.current) return;
                const bounds = event.currentTarget.getBoundingClientRect();
                const center = bounds.left + bounds.width / 2;
                const startX = x.get();
                const startY = y.get();
                x.jump(startX);
                y.jump(startY);
                moved.current = false;
                drag.current = {
                    id: event.pointerId, x: event.clientX, y: event.clientY, startX, startY,
                    left: Math.min(0, startX + 32 - center),
                    right: Math.max(0, startX + document.documentElement.clientWidth - 32 - center),
                    bottom: Math.max(0, startY + document.documentElement.clientHeight - 46 - bounds.top),
                };
                event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
                const grip = drag.current;
                if (grip?.id !== event.pointerId) return;
                const dx = event.clientX - grip.x;
                const dy = event.clientY - grip.y;
                if (Math.hypot(dx, dy) > 5) moved.current = true;
                if (!moved.current) return;
                x.jump(Math.max(-245, grip.left, Math.min(245, grip.right, grip.startX + dx)));
                y.jump(Math.max(-length.get() * 0.72, Math.min(215, grip.bottom, grip.startY + dy)));
            }}
            onLostPointerCapture={(event) => {
                if (drag.current?.id !== event.pointerId) return;
                drag.current = null;
                returnToRest();
            }}
            onClick={(event) => {
                if (event.detail === 0 || !moved.current) setFlipped((value) => !value);
                moved.current = false;
            }}
            onKeyDown={(event) => {
                const nudges: Record<string, [number, number]> = {
                    ArrowLeft: [-33, 0], ArrowRight: [33, 0], ArrowUp: [0, -18], ArrowDown: [0, 30],
                };
                const nudge = nudges[event.key];
                if (!nudge) return;
                event.preventDefault();
                x.jump(nudge[0]);
                y.jump(nudge[1]);
            }}
            onKeyUp={(event) => { if (event.key.startsWith("Arrow")) returnToRest(); }}
            onBlur={() => { if (!drag.current) returnToRest(); }} />
        <div className="identity-card-inner">
            <div className="identity-face identity-front" aria-hidden="true"><span className="identity-face-top">{initials} / {identity.location.split(",")[0]}</span><Image src={profile.photo} width={283} height={283} alt="" draggable={false} /><strong>{profile.name}</strong><span>{identity.role}</span></div>
            <div className="identity-face identity-back" inert={!flipped}>
                <div className="identity-back-top"><span>{initials}</span>{tr ? "Arka yüz" : "Back side"}</div>
                <a className="identity-qr" href="https://youtu.be/dQw4w9WgXcQ" target="_blank" rel="noreferrer" aria-label={tr ? "QR bağlantısını YouTube’da aç" : "Open the QR link on YouTube"}>
                    <Image src="/portfolio/identity-qr.png" width={330} height={330} alt="" draggable={false} />
                    <span>{tr ? "Tara veya tıkla" : "Scan or tap"}</span>
                </a>
                <div className="identity-back-details">
                    {contactLinks.map(({ Icon, href, label }) => <a className="identity-back-detail" key={href} href={href}
                        target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" title={label}>
                        <Icon size={13} aria-hidden="true" /><span>{label}</span>
                    </a>)}
                    {identity.location && <span className="identity-back-detail" title={identity.location}><MapPin size={13} aria-hidden="true" /><span>{identity.location}</span></span>}
                </div>
            </div>
        </div>
        </div>
        <span className="identity-hint">{tr ? "Çek, bırak veya çevir" : "Drag, release, or flip"}</span>
        </motion.div>
    </div>;
}

function Offset(props: DemoProps) {
    const { language, t } = useLanguage();
    const { profile } = usePortfolioIdentity();
    const tr = language === "tr";
    const track = useRef<HTMLDivElement>(null);
    const [selected, setSelected] = useState(crow.id);
    const project = props.highlights.find((item) => item.id === selected) ?? props.highlights[0];
    const [firstName, ...surname] = profile.name.split(" ");
    const chapterIds = props.highlights.map((item) => item.id).join("|");

    useEffect(() => {
        const steps = track.current?.querySelectorAll<HTMLElement>("[data-chapter]");
        if (!steps || !("IntersectionObserver" in window)) return;
        const observer = new IntersectionObserver((entries) => {
            const entry = entries.find((item) => item.isIntersecting);
            if (entry) setSelected((entry.target as HTMLElement).dataset.chapter ?? crow.id);
        }, { rootMargin: "-30% 0px -46% 0px" });
        steps.forEach((step) => observer.observe(step));
        return () => observer.disconnect();
    }, [chapterIds]);

    return <div className="offset-shell">
        <section className="offset-cover">
            <header><div>{props.languageControl}<CVLink {...props} /></div></header>
            <p>{profile[language].role} · {profile[language].location}</p>
            <h1><span>{firstName}</span> <em>{surname.join(" ")}.</em></h1>
            <IdentityCard />
            <a className="portfolio-button" href="#offset-work">{tr ? "Proje seçkisine geç" : "Go to selected work"}</a>
        </section>
        <section id="offset-work" className="offset-work" aria-label={t("nav.projects")}>
            <div className="offset-steps" ref={track}>
                {props.highlights.map((item) => <article data-chapter={item.id} key={item.id}>
                    <div className="offset-inline-art"><ProjectImage project={item} /></div>
                    <h2>{nameOf(item, language)}</h2><p>{summaryOf(item, language)}</p><button className="text-link" onClick={() => props.openProject(item)}>{t("projects.viewProject")} <Plus size={16} aria-hidden="true" /></button>
                </article>)}
            </div>
            {project && <figure className="offset-sticky"><div className="offset-print" key={project.id}><ProjectImage project={project} /></div><figcaption>{nameOf(project, language)}</figcaption></figure>}
        </section>
        <footer className="offset-footer"><div><Bio /><LibraryEntries {...props} /></div><div><h2>{t("nav.contact")}</h2><Connect form /></div></footer>
    </div>;
}

const demo = { editorial: NewspaperDemo, console: Workbench, blueprint: Switchboard, studio: ContactSheet, offset: Offset };

export function PortfolioDemo({ design, ...props }: DemoProps & { design: Design }) {
    const Demo = demo[design];
    return <Demo {...props} />;
}
