import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import type { Project } from "@/types/project";
import type { Certificate } from "@/types/certificate";
import type { BlogPost } from "@/types/blog";
import { isCrowProject } from "@/data/portfolio";
import { ImageUploader } from "./ImageUploader";
import { Field, SaveButton, validMedia, validWebLink } from "./AdminSettings";

export type Entry = Project | Certificate | BlogPost;
export type EntryCollection = "projects" | "certificates" | "posts";
type EntryMap = { projects: Project; certificates: Certificate; posts: BlogPost };

const entryNames: Record<EntryCollection, string> = { projects: "proje", certificates: "sertifika", posts: "yazı" };
const categories = ["Web Development", "Mobile App", "Tools", "All"] as const;

function text(data: FormData, key: string) {
    return String(data.get(key) ?? "").trim();
}

function EntryEditor<K extends EntryCollection>({ collection, editing, saving, onSave, onCancel }: {
    collection: K; editing: EntryMap[K] | null; saving: boolean;
    onSave: (entry: EntryMap[K]) => Promise<void>; onCancel: () => void;
}) {
    const project = collection === "projects" ? editing as Project | null : null;
    const certificate = collection === "certificates" ? editing as Certificate | null : null;
    const post = collection === "posts" ? editing as BlogPost | null : null;
    const [image, setImage] = useState(editing?.image ?? "");
    const [gallery, setGallery] = useState(project?.gallery ?? certificate?.gallery ?? []);
    const [galleryItem, setGalleryItem] = useState("");
    const [error, setError] = useState("");

    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const id = editing?.id ?? crypto.randomUUID();
        const title = text(values, "title");
        const title_tr = text(values, "title_tr");
        const primaryImage = image.trim();
        const images = [...new Set([...gallery, galleryItem.trim()].filter(Boolean))];
        if (!title) return setError("İngilizce başlık gerekli.");
        if (!validMedia(primaryImage) || images.some((url) => !validMedia(url))) {
            return setError("Görsel adreslerini kontrol et.");
        }
        setError("");
        const saved = { ...editing, id, title, title_tr, image: primaryImage };

        if (collection === "projects") {
            const githubUrl = text(values, "githubUrl");
            const demoUrl = text(values, "demoUrl");
            if (!validWebLink(githubUrl) || !validWebLink(demoUrl)) return setError("Proje bağlantılarını kontrol et.");
            const item: Project = {
                ...saved, githubUrl, demoUrl, category: text(values, "category") as Project["category"],
                description: text(values, "description"), description_tr: text(values, "description_tr"), gallery: images,
                technologies: [...new Set(text(values, "technologies").split(",").map((value) => value.trim()).filter(Boolean))],
                featured: values.has("featured"),
                ...(project && isCrowProject(project) ? { caseStudy: "crow" as const } : {}),
            };
            void onSave(item as EntryMap[K]);
        } else if (collection === "certificates") {
            const credentialUrl = text(values, "credentialUrl");
            if (!validWebLink(credentialUrl)) return setError("Doğrulama bağlantısını kontrol et.");
            const issuer = text(values, "issuer");
            if (!issuer) return setError("Kurum adı gerekli.");
            const item: Certificate = {
                ...saved, gallery: images, credentialUrl, issuer,
                issuer_tr: text(values, "issuer_tr"), date: text(values, "date"), date_tr: text(values, "date_tr"),
            };
            void onSave(item as EntryMap[K]);
        } else {
            const item: BlogPost = {
                ...saved, date: text(values, "date") || new Date().toISOString().slice(0, 10),
                category: text(values, "category") || "General", category_tr: text(values, "category_tr"),
                excerpt: text(values, "excerpt"), excerpt_tr: text(values, "excerpt_tr"),
                content: text(values, "content"), content_tr: text(values, "content_tr"),
                readTime: text(values, "readTime"), readTime_tr: text(values, "readTime_tr"),
            };
            void onSave(item as EntryMap[K]);
        }
    }

    return <form className="admin-card admin-form" onSubmit={save}>
        <h3>{editing ? "Kaydı düzenle" : `Yeni ${entryNames[collection]}`}</h3>
        <div className="admin-fields">
            <Field label="Başlık · İngilizce"><input name="title" required defaultValue={editing?.title} /></Field>
            <Field label="Başlık · Türkçe"><input name="title_tr" defaultValue={editing?.title_tr} /></Field>
            {collection === "projects" && <>
                <Field label="Açıklama · İngilizce"><textarea name="description" rows={4} defaultValue={project?.description} /></Field>
                <Field label="Açıklama · Türkçe"><textarea name="description_tr" rows={4} defaultValue={project?.description_tr} /></Field>
                <Field label="Kategori"><select name="category" defaultValue={project?.category ?? "Web Development"}>{categories.map((item) => <option key={item}>{item}</option>)}</select></Field>
                <Field label="Teknolojiler (virgülle ayır)"><input name="technologies" defaultValue={project?.technologies?.join(", ")} /></Field>
                <Field label="Proje GitHub bağlantısı"><input name="githubUrl" type="url" defaultValue={project?.githubUrl} /></Field>
                <Field label="Proje demo bağlantısı"><input name="demoUrl" type="url" defaultValue={project?.demoUrl} /></Field>
                <label className="admin-check"><input type="checkbox" name="featured" defaultChecked={project?.featured} /><span>Öne çıkar</span></label>
            </>}
            {collection === "certificates" && <>
                <Field label="Kurum · İngilizce"><input name="issuer" required defaultValue={certificate?.issuer} /></Field>
                <Field label="Kurum · Türkçe"><input name="issuer_tr" defaultValue={certificate?.issuer_tr} /></Field>
                <Field label="Tarih · İngilizce"><input name="date" defaultValue={certificate?.date} /></Field>
                <Field label="Tarih · Türkçe"><input name="date_tr" defaultValue={certificate?.date_tr} /></Field>
                <Field label="Doğrulama bağlantısı"><input name="credentialUrl" type="url" defaultValue={certificate?.credentialUrl} /></Field>
            </>}
            {collection === "posts" && <>
                <Field label="Kategori · İngilizce"><input name="category" defaultValue={post?.category} /></Field>
                <Field label="Kategori · Türkçe"><input name="category_tr" defaultValue={post?.category_tr} /></Field>
                <Field label="Yayın tarihi"><input name="date" type="date" defaultValue={post?.date?.slice(0, 10)} /></Field>
                <Field label="Okuma süresi · İngilizce"><input name="readTime" defaultValue={post?.readTime} /></Field>
                <Field label="Okuma süresi · Türkçe"><input name="readTime_tr" defaultValue={post?.readTime_tr} /></Field>
                <Field label="Özet · İngilizce"><textarea name="excerpt" rows={3} defaultValue={post?.excerpt} /></Field>
                <Field label="Özet · Türkçe"><textarea name="excerpt_tr" rows={3} defaultValue={post?.excerpt_tr} /></Field>
                <Field label="İçerik · İngilizce"><textarea name="content" rows={7} defaultValue={post?.content} /></Field>
                <Field label="İçerik · Türkçe"><textarea name="content_tr" rows={7} defaultValue={post?.content_tr} /></Field>
            </>}
        </div>
        <div><p className="admin-field-title">{collection === "certificates" ? "Sertifika belgesi" : "Kapak görseli"}</p>
            <ImageUploader value={image} onChange={setImage} placeholder={collection === "certificates" ? "Sertifika görseli adresi" : "Kapak görseli adresi"} />
        </div>
        {collection !== "posts" && <div>
            <p className="admin-field-title">Ek görseller</p>
            {!!gallery.length && <ul className="admin-gallery">{gallery.map((src, index) => <li key={`${index}-${src.slice(0, 60)}`}>
                <span>Görsel {index + 1}</span>
                <button type="button" className="admin-icon" aria-label={`Görsel ${index + 1} kaldır`} onClick={() => setGallery(gallery.filter((_, i) => i !== index))}><Trash2 size={15} /></button>
            </li>)}</ul>}
            <ImageUploader value={galleryItem} onChange={setGalleryItem} placeholder="Ek görsel adresi" />
            {galleryItem && <button type="button" className="admin-secondary" onClick={() => { setGallery([...gallery, galleryItem.trim()]); setGalleryItem(""); }}>Galeriye ekle</button>}
        </div>}
        {error && <p className="admin-error" role="alert">{error}</p>}
        <div className="admin-inline"><SaveButton saving={saving} /><button type="button" className="admin-secondary" onClick={onCancel}>Vazgeç</button></div>
    </form>;
}

export function AdminEntries<K extends EntryCollection>({ collection, items, saving, save, remove, move }: {
    collection: K; items: EntryMap[K][]; saving: boolean;
    save: (entry: EntryMap[K]) => Promise<boolean>;
    remove: (entry: EntryMap[K]) => Promise<void>;
    move: (entries: EntryMap[K][]) => Promise<void>;
}) {
    const [editor, setEditor] = useState<EntryMap[K] | "new" | null>(null);
    const [deleteId, setDeleteId] = useState("");

    function reorder(index: number, offset: number) {
        const updated = [...items];
        const target = index + offset;
        if (target < 0 || target >= items.length) return;
        [updated[index], updated[target]] = [updated[target], updated[index]];
        void move(updated);
    }

    return <div className="admin-list-area">
        <div className="admin-inline"><button type="button" className="admin-primary" onClick={() => setEditor("new")}><Plus size={16} />Yeni {entryNames[collection]}</button></div>
        <ul className="admin-items admin-card">{items.map((item, index) => <li key={item.id}>
            <div className="admin-item-title"><strong>{item.title_tr || item.title}</strong><small>{item.title}</small></div>
            <div className="admin-inline">
                <button type="button" className="admin-icon" aria-label={`${item.title} yukarı taşı`} disabled={saving || index === 0} onClick={() => reorder(index, -1)}><ArrowUp size={16} /></button>
                <button type="button" className="admin-icon" aria-label={`${item.title} aşağı taşı`} disabled={saving || index === items.length - 1} onClick={() => reorder(index, 1)}><ArrowDown size={16} /></button>
                <button type="button" className="admin-secondary" aria-label={`${item.title} düzenle`} onClick={() => setEditor(item)}><Pencil size={15} />Düzenle</button>
                <button type="button" className="admin-icon admin-danger" aria-label={`${item.title} sil`} onClick={() => setDeleteId(item.id)}><Trash2 size={16} /></button>
            </div>
            {deleteId === item.id && <div className="admin-delete-confirm"><span>Bu kaydı silmek istiyor musun?</span>
                <button className="admin-secondary admin-danger" disabled={saving} type="button" onClick={async () => {
                    await remove(item);
                    setDeleteId("");
                    if (editor !== "new" && editor?.id === item.id) setEditor(null);
                }}>Sil</button><button className="admin-secondary" type="button" onClick={() => setDeleteId("")}>Vazgeç</button></div>}
        </li>)}{items.length === 0 && <li>Henüz kayıt eklenmedi.</li>}</ul>
        {editor && <EntryEditor key={editor === "new" ? "new" : editor.id} collection={collection}
            editing={editor === "new" ? null : editor} saving={saving}
            onSave={async (entry) => { if (await save(entry)) setEditor(null); }} onCancel={() => setEditor(null)} />}
    </div>;
}
