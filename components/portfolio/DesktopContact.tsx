import { useState } from "react";
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ContactForm } from "./ContactForm";
import { usePortfolioIdentity } from "./PortfolioIdentity";

export function DesktopContact() {
    const { language } = useLanguage();
    const { profile, contact } = usePortfolioIdentity();
    const tr = language === "tr";
    const { heading, intro } = contact[language];
    const { email } = profile;
    const [copyResult, setCopyResult] = useState<{ email: string; copied: boolean } | null>(null);
    const result = copyResult?.email === email ? copyResult : null;
    const socials = [
        { name: "GitHub", href: profile.github, Icon: Github },
        { name: "LinkedIn", href: profile.linkedin, Icon: Linkedin },
    ].filter(({ href }) => href);

    async function copyEmail() {
        try {
            await navigator.clipboard.writeText(email);
            setCopyResult({ email, copied: true });
        } catch {
            setCopyResult({ email, copied: false });
        }
    }

    return <div className="desk-contact">
        <div className="desk-contact-intro">
            {heading && <h2>{heading}</h2>}
            {intro && <p>{intro}</p>}
            {email && <>
                <a className="desk-contact-address" href={`mailto:${email}`}>{email}<ArrowUpRight size={17} aria-hidden="true" /></a>
                <div className="desk-contact-actions">
                    <a className="desk-action desk-action-primary" href={`mailto:${email}`}><Mail size={16} aria-hidden="true" />{tr ? "E-posta yaz" : "Write an email"}</a>
                    <button className="desk-action" type="button" onClick={copyEmail}><Copy size={16} aria-hidden="true" />{tr ? "E-postayı kopyala" : "Copy email"}</button>
                </div>
                <p className="desk-contact-feedback" role="status">
                    {result?.copied && <><Check size={14} aria-hidden="true" />{tr ? "E-posta kopyalandı." : "Email copied."}</>}
                    {result?.copied === false && (tr ? "Kopyalanamadı. Adresi seçip kopyalayabilirsin." : "Copy failed. You can select and copy the address.")}
                </p>
            </>}
            {socials.length > 0 && <nav className="desk-contact-socials" aria-label={tr ? "Sosyal bağlantılar" : "Social links"}>
                {socials.map(({ name, href, Icon }) => <a key={name} href={href} target="_blank" rel="noreferrer">
                    <Icon size={20} aria-hidden="true" /><strong>{name}</strong><ArrowUpRight size={15} aria-hidden="true" />
                </a>)}
            </nav>}
            {profile[language].location && <p className="desk-contact-location"><MapPin size={15} aria-hidden="true" />{profile[language].location}</p>}
        </div>
        <section className="desk-contact-form" aria-labelledby="desk-contact-form-heading">
            <h3 id="desk-contact-form-heading">{tr ? "Mesaj formu" : "Message form"}</h3>
            <ContactForm />
        </section>
    </div>;
}
