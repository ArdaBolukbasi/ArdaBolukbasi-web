import { useState, type FormEvent } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePortfolioIdentity } from "./PortfolioIdentity";

const contactEndpoint = "https://formspree.io/f/myzrbwgz";

export function ContactForm() {
    const { t, language } = useLanguage();
    const { contact } = usePortfolioIdentity();
    const copy = contact[language];
    const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (status === "sending") return;
        const form = event.currentTarget;
        setStatus("sending");

        try {
            const response = await fetch(contactEndpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });
            if (!response.ok) throw new Error("Contact form submission failed");
            form.reset();
            setStatus("success");
        } catch {
            setStatus("error");
        }
    }

    return (
        <form className="portfolio-form" action={contactEndpoint} method="post" onSubmit={submit}>
            <div className="form-pair">
                <label>{copy.name}<input name="name" autoComplete="name" required /></label>
                <label>{copy.email}<input name="email" type="email" autoComplete="email" required /></label>
            </div>
            <label>{copy.message}<textarea name="message" rows={4} required /></label>
            <button className="portfolio-button" type="submit" disabled={status === "sending"}>
                {status === "sending" ? t("contact.sending") : copy.button}
            </button>
            <div className="form-feedback" aria-live="polite">
                {status === "success" && t("contact.messageSent")}
                {status === "error" && (language === "tr" ? "Mesaj gönderilemedi. Tekrar deneyebilir veya e-posta gönderebilirsin." : "Your message couldn’t be sent. Try again or get in touch by email.")}
            </div>
        </form>
    );
}
