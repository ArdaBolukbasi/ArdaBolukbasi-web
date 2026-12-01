import { useState, type FormEvent } from "react";
import { Film, Pencil, Plus, Trash2 } from "lucide-react";
import type { ManagedVideo } from "@/types/video";
import { Field, SaveButton, validMedia, validWebLink } from "./AdminSettings";

export function AdminVideos({ videos, saving, save, remove }: {
    videos: ManagedVideo[];
    saving: boolean;
    save: (video: ManagedVideo) => Promise<boolean>;
    remove: (id: string) => Promise<boolean>;
}) {
    const [draft, setDraft] = useState<ManagedVideo | null>(null);
    const [deleteId, setDeleteId] = useState("");
    const [error, setError] = useState("");

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!draft) return;
        const src = draft.src.trim();
        const tr = draft.title.tr.trim();
        const en = draft.title.en.trim();
        if (!tr || !src || !validWebLink(src, true) || !validMedia(draft.poster?.trim() ?? "")) {
            setError("Türkçe başlığı, doğrudan MP4 adresini ve kapak adresini kontrol et.");
            return;
        }
        if (videos.some((video) => video.id !== draft.id && video.src === src)) {
            setError("Bu video adresi zaten kayıtlı.");
            return;
        }
        setError("");
        if (await save({ ...draft, src, poster: draft.poster?.trim() ?? "", title: { tr, en: en || tr } })) setDraft(null);
    }

    return <div className="admin-list-area">
        <button type="button" className="admin-primary justify-self-start" onClick={() => {
            setError("");
            setDraft({ id: crypto.randomUUID(), src: "", title: { tr: "", en: "" } });
        }}><Plus size={16} /> Yeni video</button>
        <ul className="admin-items admin-card">
            {videos.map((video) => <li key={video.id}>
                <div className="admin-item-title"><strong>{video.title.tr || video.title.en}</strong><small>{video.src}</small></div>
                <div className="admin-inline">
                    <button type="button" className="admin-secondary" onClick={() => { setError(""); setDraft(video); }}><Pencil size={15} />Düzenle</button>
                    <button type="button" className="admin-icon admin-danger" aria-label={`${video.title.tr || video.title.en} sil`} onClick={() => setDeleteId(video.id)}><Trash2 size={16} /></button>
                </div>
                {deleteId === video.id && <div className="admin-delete-confirm">
                    <span>Video listeden kaldırılsın mı?</span>
                    <button type="button" className="admin-secondary admin-danger" disabled={saving} onClick={async () => {
                        if (await remove(video.id)) {
                            setDeleteId("");
                            if (draft?.id === video.id) setDraft(null);
                        }
                    }}>Kaldır</button>
                    <button type="button" className="admin-secondary" onClick={() => setDeleteId("")}>Vazgeç</button>
                </div>}
            </li>)}
            {!videos.length && <li>Henüz video kaydı yok.</li>}
        </ul>
        {draft && <form className="admin-card admin-form" onSubmit={submit}>
            <h3><Film size={18} /> Video bilgileri</h3>
            <div className="admin-fields">
                <Field label="Başlık · Türkçe"><input required value={draft.title.tr} onChange={(e) => setDraft({ ...draft, title: { ...draft.title, tr: e.target.value } })} /></Field>
                <Field label="Başlık · İngilizce"><input value={draft.title.en} onChange={(e) => setDraft({ ...draft, title: { ...draft.title, en: e.target.value } })} /></Field>
                <Field label="MP4 adresi"><input required value={draft.src} placeholder="/videos/crow.mp4" onChange={(e) => setDraft({ ...draft, src: e.target.value })} /></Field>
                <Field label="Kapak adresi"><input value={draft.poster ?? ""} placeholder="/portfolio/crow-board.webp" onChange={(e) => setDraft({ ...draft, poster: e.target.value })} /></Field>
            </div>
            <p className="admin-muted">Doğrudan HTTPS video adresi gir veya siteye eklediğin dosyayı /videos/dosya.mp4 olarak seç.</p>
            {error && <p className="admin-error" role="alert">{error}</p>}
            <div className="admin-inline"><SaveButton saving={saving} /><button type="button" className="admin-secondary" onClick={() => setDraft(null)}>Vazgeç</button></div>
        </form>}
    </div>;
}
