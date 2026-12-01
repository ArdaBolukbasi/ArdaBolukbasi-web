import { useState, type FormEvent, type ReactNode } from "react";
import { FileText, Save } from "lucide-react";
import { ImageUploader } from "./ImageUploader";
import { cvHrefFor, type ContentLanguage, type CVDocuments, type EditableContact, type EditableProfile, type PortfolioSettings } from "@/lib/portfolio-settings";
import { defaultProfile } from "@/lib/portfolio-settings";

export function Field({ label, children }: { label: string; children: ReactNode }) {
    return <label className="admin-field"><span>{label}</span>{children}</label>;
}

export function validWebLink(value: string, local = false) {
    if (!value) return true;
    if (local && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return true;
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
    } catch {
        return false;
    }
}

export function validMedia(value: string, format: "image" | "pdf" = "image") {
    const base64 = format === "pdf" ? /^data:application\/pdf;base64,/i : /^data:image\/(?:jpe?g|png|webp|gif);base64,/i;
    return validWebLink(value, true) || base64.test(value);
}

export function SaveButton({ saving }: { saving: boolean }) {
    return <button type="submit" className="admin-primary" disabled={saving}><Save size={16} aria-hidden="true" />{saving ? "Kaydediliyor…" : "Kaydet"}</button>;
}

const languages = [["tr", "Türkçe"], ["en", "İngilizce"]] as const;

export function AdminIdentityForm({ initial, saving, save }: {
    initial: EditableProfile; saving: boolean; save: (value: EditableProfile) => Promise<void>;
}) {
    const [draft, setDraft] = useState(initial);
    const [stack, setStack] = useState(initial.stack.join(", "));
    const [error, setError] = useState("");

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const value = { ...draft, name: draft.name.trim(), photo: draft.photo.trim() || defaultProfile.photo, email: draft.email.trim(),
            github: draft.github.trim(), linkedin: draft.linkedin.trim(),
            stack: [...new Set(stack.split(",").map((item) => item.trim()).filter(Boolean))] };
        if (!value.name) return setError("Ad soyad gerekli.");
        if (!validMedia(value.photo) || !validWebLink(value.github) || !validWebLink(value.linkedin)) {
            return setError("Fotoğraf ve sosyal bağlantı adreslerini kontrol et.");
        }
        setError("");
        void save(value);
    }

    return <form className="admin-card admin-form" onSubmit={submit}>
        <div className="admin-fields">
            <Field label="Ad soyad"><input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
            <Field label="İletişim e-postası"><input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></Field>
            <Field label="GitHub bağlantısı"><input type="url" value={draft.github} onChange={(e) => setDraft({ ...draft, github: e.target.value })} /></Field>
            <Field label="LinkedIn bağlantısı"><input type="url" value={draft.linkedin} onChange={(e) => setDraft({ ...draft, linkedin: e.target.value })} /></Field>
            <Field label="Teknolojiler (virgülle ayır)"><input value={stack} onChange={(e) => setStack(e.target.value)} /></Field>
        </div>
        <div><p className="admin-field-title">Profil fotoğrafı</p><ImageUploader value={draft.photo} onChange={(photo) => setDraft((current) => ({ ...current, photo }))} placeholder="Profil fotoğrafı adresi" /></div>
        <div className="admin-fields">
            {languages.map(([language, title]) => <fieldset key={language} className="admin-fieldset"><legend>{title}</legend>
                <Field label={`Unvan · ${title}`}><input value={draft[language].role} onChange={(e) => setDraft({ ...draft, [language]: { ...draft[language], role: e.target.value } })} /></Field>
                <Field label={`Konum · ${title}`}><input value={draft[language].location} onChange={(e) => setDraft({ ...draft, [language]: { ...draft[language], location: e.target.value } })} /></Field>
                <Field label={`Hakkımda · ${title}`}><textarea rows={4} value={draft[language].bio} onChange={(e) => setDraft({ ...draft, [language]: { ...draft[language], bio: e.target.value } })} /></Field>
            </fieldset>)}
        </div>
        {error && <p role="alert" className="admin-error">{error}</p>}
        <SaveButton saving={saving} />
    </form>;
}

const contactFields = [
    { key: "heading", label: "Başlık" },
    { key: "intro", label: "Açıklama" },
    { key: "name", label: "Ad alanı etiketi" },
    { key: "email", label: "E-posta alanı etiketi" },
    { key: "message", label: "Mesaj alanı etiketi" },
    { key: "button", label: "Gönder düğmesi" },
] as const;

export function AdminContactForm({ initial, saving, save }: {
    initial: EditableContact; saving: boolean; save: (value: EditableContact) => Promise<void>;
}) {
    const [draft, setDraft] = useState(initial);
    return <form className="admin-card admin-form" onSubmit={(event) => { event.preventDefault(); void save(draft); }}>
        <div className="admin-fields">
            {languages.map(([language, title]) => <fieldset key={language} className="admin-fieldset"><legend>{title}</legend>
                {contactFields.map(({ key, label }) => {
                    const change = (value: string) => setDraft({ ...draft, [language]: { ...draft[language], [key]: value } });
                    return <Field key={key} label={`${label} · ${title}`}>{key === "intro"
                        ? <textarea rows={3} value={draft[language][key]} onChange={(e) => change(e.target.value)} />
                        : <input required={key !== "heading"} value={draft[language][key]} onChange={(e) => change(e.target.value)} />}</Field>;
                })}
            </fieldset>)}
        </div>
        <SaveButton saving={saving} />
    </form>;
}

function CVEditor({ language, title, active, saving, save }: {
    language: ContentLanguage; title: string; active: string; saving: boolean; save: (language: ContentLanguage, href: string) => Promise<void>;
}) {
    const [draft, setDraft] = useState(active);
    const [error, setError] = useState("");
    return <form className="admin-card admin-form" onSubmit={(event) => {
        event.preventDefault();
        const clean = draft.trim();
        if (!validMedia(clean, "pdf")) return setError("Geçerli bir PDF veya PDF bağlantısı gir.");
        setError("");
        void save(language, clean);
    }}>
        <h3><FileText size={18} aria-hidden="true" /> {title} CV</h3>
        <ImageUploader value={draft} onChange={setDraft} accept="application/pdf" placeholder={`${title} PDF adresi`} />
        <p className="admin-muted">PDF yükleme sınırı 700 KB. Daha büyük dosya için PDF bağlantısı ekle.</p>
        <div className="admin-inline">
            <a className="admin-secondary" href={active} target={active.startsWith("data:") ? undefined : "_blank"} rel="noreferrer" download={active.startsWith("data:") ? `CV-${language}.pdf` : undefined}>Kayıtlı PDF</a>
            <button className="admin-secondary" type="button" onClick={() => setDraft("")}>Varsayılan PDF’ye dön</button>
            <SaveButton saving={saving} />
        </div>
        {error && <p role="alert" className="admin-error">{error}</p>}
    </form>;
}

export function AdminCV({ settings, docs, saving, save }: {
    settings: PortfolioSettings; docs: CVDocuments; saving: boolean; save: (language: ContentLanguage, href: string) => Promise<void>;
}) {
    return <div className="admin-fields">{languages.map(([language, title]) => {
        const active = cvHrefFor(language, settings, docs);
        return <CVEditor key={`${language}-${active}`} language={language} title={title} active={active} saving={saving} save={save} />;
    })}</div>;
}
