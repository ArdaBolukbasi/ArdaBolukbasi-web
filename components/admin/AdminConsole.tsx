"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Award, Download, FileText, Film, FolderOpen, LockKeyhole, LogOut, Mail, NotebookPen, UserRound } from "lucide-react";
import { onIdTokenChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { deleteDoc, doc, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { crow, isCrowProject, portfolioProjects } from "@/data/portfolio";
import { localPreviewAvailable, resetPortfolioPreview, writePortfolioPreview } from "@/lib/portfolio-preview";
import { getContactCopy, getPublicProfile, type ContentLanguage, type PortfolioSettings } from "@/lib/portfolio-settings";
import { usePortfolioContent } from "@/lib/use-portfolio-content";
import { AdminContactForm, AdminCV, AdminIdentityForm, Field } from "./AdminSettings";
import { AdminEntries, type Entry, type EntryCollection } from "./AdminEntries";
import { AdminVideos } from "./AdminVideos";
import type { ManagedVideo } from "@/types/video";
import "./admin-console.css";

const tabs = [
    { id: "profile", label: "Profil", description: "Profil kartı, hakkımda ve sosyal bağlantılar", Icon: UserRound },
    { id: "projects", label: "Projeler", description: "Proje içerikleri, görseller ve sıralama", Icon: FolderOpen },
    { id: "certificates", label: "Sertifikalar", description: "Sertifika belgeleri ve doğrulama bağlantıları", Icon: Award },
    { id: "cv", label: "CV", description: "Türkçe ve İngilizce özgeçmişler", Icon: FileText },
    { id: "contact", label: "İletişim", description: "İletişim penceresi ve form metinleri", Icon: Mail },
    { id: "posts", label: "Yazılar", description: "Portfolyo yazıları ve özetleri", Icon: NotebookPen },
    { id: "videos", label: "Videolar", description: "Portfolyo video adresleri, başlıkları ve kapakları", Icon: Film },
] as const;
const cloudCollection = { projects: "projects", certificates: "certificates", posts: "blogs" } as const;
const ownerEmail = process.env.NEXT_PUBLIC_PORTFOLIO_ADMIN_EMAIL ?? "arda@ardabolukbasi.com";

function exportEntries(table: EntryCollection, items: Entry[]) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(items, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${cloudCollection[table]}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AdminConsole() {
    const [admin, setAdmin] = useState("");
    const [authReady, setAuthReady] = useState(false);
    const [localAvailable, setLocalAvailable] = useState(false);
    const [local, setLocal] = useState(false);
    const [resetOpen, setResetOpen] = useState(false);
    const [loginBusy, setLoginBusy] = useState(false);
    const [authError, setAuthError] = useState("");
    const [section, setSection] = useState<typeof tabs[number]["id"]>("profile");
    const [notice, setNotice] = useState<{ text: string; failed?: boolean } | null>(null);
    const [saving, setSaving] = useState(false);
    const writeInProgress = useRef(false);
    const data = usePortfolioContent({ enabled: !!admin || local, includePreview: local });
    const projects = portfolioProjects(data.projects, data.settings.crowHidden);
    const tableData = { projects, certificates: data.certificates, posts: data.posts };

    useEffect(() => {
        const timer = window.setTimeout(() => setLocalAvailable(localPreviewAvailable()), 0);
        let generation = 0;
        const stop = onIdTokenChanged(auth, async (user) => {
            const revision = ++generation;
            const token = await user?.getIdTokenResult().catch(() => null);
            if (revision !== generation) return;
            const allowed = token?.claims.portfolioAdmin === true;
            setAdmin(allowed ? user?.email ?? user?.uid ?? "" : "");
            if (user && !allowed) setAuthError("Bu Firebase hesabında portfolyo yönetici yetkisi bulunmuyor.");
            setLoginBusy(false);
            setAuthReady(true);
        });
        return () => { generation++; stop(); window.clearTimeout(timer); };
    }, []);

    async function login(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        setAuthError("");
        setLoginBusy(true);
        try {
            const username = String(fields.get("username")).trim();
            await signInWithEmailAndPassword(auth, username.toLowerCase() === "arda" ? ownerEmail : username, String(fields.get("password")));
        } catch {
            setAuthError("Oturum açılamadı. Kullanıcı adını, parolayı ve Firebase bağlantısını kontrol et.");
            setLoginBusy(false);
        }
    }

    async function persist(write: () => Promise<void>, message: string) {
        if (writeInProgress.current || (!admin && !local)) return false;
        writeInProgress.current = true;
        setSaving(true);
        setNotice(null);
        try {
            await write();
            setNotice({ text: local ? `${message} Yerel önizleme güncellendi.` : message });
            return true;
        } catch (error) {
            const code = error && typeof error === "object" && "code" in error ? error.code : "";
            setNotice({ failed: true, text: code === "permission-denied"
                ? "Firebase bu değişiklik için yazma izni vermedi."
                : "Kaydedilemedi. Bağlantıyı ve yüklenen dosyaların boyutunu kontrol et." });
            return false;
        } finally {
            writeInProgress.current = false;
            setSaving(false);
        }
    }

    async function saveSettings(patch: PortfolioSettings) {
        await persist(async () => {
            if (local) writePortfolioPreview((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
            else await setDoc(doc(db, "settings", "profile"), patch, { merge: true });
        }, "Ayarlar kaydedildi.");
    }

    async function saveCV(language: ContentLanguage, href: string) {
        await persist(async () => {
            if (local) writePortfolioPreview((current) => ({ ...current, cvDocuments: { ...current.cvDocuments, [language]: { href } } }));
            else await setDoc(doc(db, "settings", `cv-${language}`), { href, updatedAt: serverTimestamp() });
        }, "CV kaydedildi.");
    }

    function saveEntry(table: EntryCollection, entry: Entry) {
        const entries: Entry[] = tableData[table];
        return persist(async () => {
            const order = entries.findIndex(({ id }) => id === entry.id);
            const item = { ...entry, order: order < 0 ? Math.max(-1, ...entries.map((row) => row.order ?? 0)) + 1 : entry.order ?? order };
            const isCrow = table === "projects" && isCrowProject(entry);
            if (local) {
                writePortfolioPreview((current) => {
                    const previous: Entry[] = current[table] ?? entries;
                    const list = previous.some((row) => row.id === entry.id)
                        ? previous.map((row) => row.id === entry.id ? item : row)
                        : [...previous, item];
                    return { ...current, [table]: list, ...(isCrow ? { settings: { ...current.settings, crowHidden: false } } : {}) };
                });
            } else {
                const batch = writeBatch(db);
                const ref = doc(db, cloudCollection[table], entry.id);
                batch.set(ref, item, { merge: true });
                if (isCrow) batch.set(doc(db, "settings", "profile"), { crowHidden: false }, { merge: true });
                await batch.commit();
            }
        }, "Kayıt kaydedildi.");
    }

    async function removeEntry(table: EntryCollection, entry: Entry) {
        await persist(async () => {
            const isCrow = table === "projects" && isCrowProject(entry);
            const remove = (list: Entry[]) => list.filter((item) => isCrow ? !isCrowProject(item) : item.id !== entry.id);
            if (local) {
                writePortfolioPreview((current) => ({
                    ...current, [table]: remove(current[table] ?? tableData[table]),
                    ...(isCrow ? { settings: { ...current.settings, crowHidden: true } } : {}),
                }));
            } else {
                const batch = writeBatch(db);
                const ids = isCrow ? [...new Set([entry.id, ...data.projects.filter(isCrowProject).map(({ id }) => id)])] : [entry.id];
                ids.forEach((id) => batch.delete(doc(db, cloudCollection[table], id)));
                if (isCrow) batch.set(doc(db, "settings", "profile"), { crowHidden: true }, { merge: true });
                await batch.commit();
            }
        }, "Kayıt silindi.");
    }

    async function moveEntries(table: EntryCollection, entries: Entry[]) {
        await persist(async () => {
            if (local) writePortfolioPreview((current) => ({ ...current, [table]: entries.map((item, order) => ({ ...item, order })) }));
            else {
                const batch = writeBatch(db);
                entries.forEach((item, order) => {
                    const ref = doc(db, cloudCollection[table], item.id);
                    if (table === "projects" && item.id === crow.id && !data.projects.some(({ id }) => id === item.id)) batch.set(ref, { ...item, order });
                    else batch.update(ref, { order });
                });
                await batch.commit();
            }
        }, "Sıralama kaydedildi.");
    }

    async function logout() {
        setNotice(null);
        setResetOpen(false);
        if (local) setLocal(false);
        else {
            await signOut(auth);
            setAdmin("");
        }
    }

    function saveVideo(video: ManagedVideo) {
        return persist(async () => {
            const item = { ...video, order: video.order ?? Math.max(-1, ...data.videos.map((entry) => entry.order ?? 0)) + 1 };
            if (local) writePortfolioPreview((current) => {
                const records = current.videos ?? data.videos;
                const exists = records.some((entry) => entry.id === item.id);
                return { ...current, videos: exists ? records.map((entry) => entry.id === item.id ? item : entry) : [...records, item] };
            });
            else await setDoc(doc(db, "videos", item.id), item);
        }, "Video kaydedildi.");
    }

    function removeVideo(id: string) {
        return persist(async () => {
            if (local) writePortfolioPreview((current) => ({ ...current, videos: (current.videos ?? data.videos).filter((entry) => entry.id !== id) }));
            else await deleteDoc(doc(db, "videos", id));
        }, "Video listeden kaldırıldı.");
    }

    if (!admin && !local) return <main className="admin-console admin-login">
        <div className="admin-card admin-login-card">
            <LockKeyhole size={24} aria-hidden="true" />
            <h1>Portfolyo yönetimi</h1>
            <form className="admin-form" onSubmit={login}>
                <Field label="Kullanıcı adı veya e-posta"><input name="username" autoComplete="username" autoCapitalize="none" required /></Field>
                <Field label="Parola"><input name="password" type="password" autoComplete="current-password" required /></Field>
                <button type="submit" className="admin-primary" disabled={!authReady || loginBusy}>{loginBusy ? "Giriş yapılıyor…" : "Giriş yap"}</button>
            </form>
            {authError && <p className="admin-error" role="alert">{authError}</p>}
            {localAvailable && <div className="admin-local-login">
                <button type="button" className="admin-secondary" onClick={() => setLocal(true)}>Yerel önizlemeyi düzenle</button>
                <p className="admin-muted">Yerel değişiklikler bu tarayıcıda saklanır.</p>
            </div>}
            <Link href="/" className="admin-back">Portfolyoya dön <ArrowUpRight size={14} /></Link>
        </div>
    </main>;

    const current = tabs.find((item) => item.id === section)!;
    const publicProfile = getPublicProfile(data.settings);
    const contact = getContactCopy(data.settings);
    return <main className="admin-console">
        <header className="admin-header">
            <div><h1>Portfolyo yönetimi</h1><p className="admin-muted">{local ? "Yerel önizleme · Bu tarayıcı" : admin}</p></div>
            <div className="admin-inline">
                {local && <button className="admin-secondary" type="button" disabled={saving} onClick={() => setResetOpen(true)}>Yerel değişiklikleri temizle</button>}
                <Link href="/" target="_blank" rel="noreferrer" className="admin-secondary">Portfolyoyu aç <ArrowUpRight size={15} /></Link>
                <button type="button" className="admin-secondary" disabled={saving} onClick={() => void logout()}><LogOut size={16} /> Çıkış</button></div>
        </header>
        {local && resetOpen && <div className="admin-reset admin-inline">
            <span>Bu tarayıcıdaki tüm yerel düzenlemeler silinecek.</span>
            <button type="button" className="admin-secondary admin-danger" disabled={saving} onClick={async () => {
                if (await persist(async () => resetPortfolioPreview(), "Yerel düzenlemeler temizlendi.")) setResetOpen(false);
            }}>Temizle</button>
            <button type="button" className="admin-secondary" onClick={() => setResetOpen(false)}>Vazgeç</button>
        </div>}
        <div className="admin-layout">
            <nav className="admin-nav" aria-label="Yönetim bölümleri">
                {tabs.map(({ id, label, Icon }) => <button type="button" key={id} aria-current={section === id ? "page" : undefined}
                    onClick={() => { setNotice(null); setSection(id); }}><Icon size={17} aria-hidden="true" /><span>{label}</span></button>)}
            </nav>
            <section className="admin-content" aria-labelledby="admin-section-title">
                <header className="admin-section-header">
                    <div><h2 id="admin-section-title">{current.label}</h2><p className="admin-muted">{current.description}</p></div>
                    {(section === "projects" || section === "certificates" || section === "posts") && <button type="button" className="admin-secondary" onClick={() => exportEntries(section, tableData[section])}><Download size={16} />JSON indir</button>}
                </header>
                {notice && <p role={notice.failed ? "alert" : "status"} className={notice.failed ? "admin-error" : "admin-success"}>{notice.text}</p>}
                {section === "profile" && <AdminIdentityForm key={JSON.stringify(publicProfile)} initial={publicProfile} saving={saving} save={(identity) => saveSettings({ identity })} />}
                {section === "contact" && <AdminContactForm key={JSON.stringify(contact)} initial={contact} saving={saving} save={(copy) => saveSettings({ contact: copy })} />}
                {section === "cv" && <AdminCV settings={data.settings} docs={data.cvDocuments} saving={saving} save={saveCV} />}
                {section === "projects" && <AdminEntries key="projects" collection="projects" items={projects} saving={saving} save={(entry) => saveEntry("projects", entry)} remove={(entry) => removeEntry("projects", entry)} move={(items) => moveEntries("projects", items)} />}
                {section === "certificates" && <AdminEntries key="certificates" collection="certificates" items={data.certificates} saving={saving} save={(entry) => saveEntry("certificates", entry)} remove={(entry) => removeEntry("certificates", entry)} move={(items) => moveEntries("certificates", items)} />}
                {section === "posts" && <AdminEntries key="posts" collection="posts" items={data.posts} saving={saving} save={(entry) => saveEntry("posts", entry)} remove={(entry) => removeEntry("posts", entry)} move={(items) => moveEntries("posts", items)} />}
                {section === "videos" && <AdminVideos videos={data.videos} saving={saving} save={saveVideo} remove={removeVideo} />}
            </section>
        </div>
    </main>;
}
