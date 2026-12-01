import type { Timestamp } from "firebase/firestore";
import { profile } from "@/data/portfolio";

export type ContentLanguage = "en" | "tr";

export type ProfileCopy = { role: string; location: string; bio: string };
export type EditableProfile = {
    name: string;
    photo: string;
    email: string;
    github: string;
    linkedin: string;
    stack: string[];
    en: ProfileCopy;
    tr: ProfileCopy;
};

export const defaultProfile: EditableProfile = {
    name: profile.name,
    photo: "/portfolio/arda.webp",
    email: profile.email,
    github: profile.github,
    linkedin: profile.linkedin,
    stack: profile.stack,
    en: {
        role: "Software developer",
        location: "Istanbul, Turkey",
        bio: "I'm a third-year Software Development student at Istanbul Aydın University. I focus on C# and .NET and build tools for the web in Python.",
    },
    tr: {
        role: "Yazılım geliştirici",
        location: "İstanbul, Türkiye",
        bio: "İstanbul Aydın Üniversitesi'nde üçüncü sınıf Yazılım Geliştirme öğrencisiyim. C# ve .NET'e odaklanıyor, Python ile web araçları geliştiriyorum.",
    },
};

export const defaultContact = {
    en: {
        heading: "",
        intro: "Get in touch to talk about a project or an internship.",
        name: "Your Name",
        email: "Email Address",
        message: "Your Message",
        button: "Send Message",
    },
    tr: {
        heading: "",
        intro: "Bir proje veya staj hakkında konuşmak için bana ulaşabilirsin.",
        name: "Adınız",
        email: "E-posta Adresiniz",
        message: "Mesajınız",
        button: "Mesaj Gönder",
    },
};

export type ContactCopy = typeof defaultContact.en;
export type EditableContact = Record<ContentLanguage, ContactCopy>;
export type CVDocument = { href: string; updatedAt?: Timestamp | number | null };
export type CVDocuments = Partial<Record<ContentLanguage, CVDocument>>;
export type PortfolioSettings = {
    identity?: Partial<Omit<EditableProfile, "en" | "tr">> & { en?: Partial<ProfileCopy>; tr?: Partial<ProfileCopy> };
    contact?: Partial<Record<ContentLanguage, Partial<ContactCopy>>>;
    crowHidden?: boolean;
    cv_en?: string;
    cv_tr?: string;
    cv_en_updated_at?: Timestamp;
    cv_tr_updated_at?: Timestamp;
};

export function getPublicProfile(settings: PortfolioSettings): EditableProfile {
    return {
        ...defaultProfile,
        ...settings.identity,
        en: { ...defaultProfile.en, ...settings.identity?.en },
        tr: { ...defaultProfile.tr, ...settings.identity?.tr },
    };
}

export function getContactCopy(settings: PortfolioSettings): EditableContact {
    return {
        en: { ...defaultContact.en, ...settings.contact?.en },
        tr: { ...defaultContact.tr, ...settings.contact?.tr },
    };
}

export function cvHrefFor(language: ContentLanguage, settings: PortfolioSettings, docs: CVDocuments) {
    if (docs[language]) return docs[language].href || profile.cv[language].href;
    const field = language === "tr" ? "cv_tr" : "cv_en";
    const savedAt = settings[`${field}_updated_at`]?.toMillis?.() ?? 0;
    return (savedAt > Date.parse(profile.cv[language].uploadedAt) && settings[field]) || profile.cv[language].href;
}
