import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Clock3, Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Info, LayoutGrid, Mail, Moon, Star, Sun } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const timeZone = "Europe/Istanbul";
const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=41.0082&longitude=28.9784&current=temperature_2m,weather_code,is_day";
const weatherRefresh = 15 * 60 * 1000;
type CurrentWeather = { temperature_2m: number; weather_code: number; is_day: 0 | 1 };

function weatherCondition({ weather_code: code, is_day: day }: CurrentWeather) {
    switch (code) {
        case 0: return { Icon: day ? Sun : Moon, tr: "Açık", en: "Clear" };
        case 1:
        case 2: return { Icon: day ? CloudSun : Cloud, tr: "Parçalı bulutlu", en: "Partly cloudy" };
        case 3: return { Icon: Cloud, tr: "Bulutlu", en: "Overcast" };
        case 45:
        case 48: return { Icon: CloudFog, tr: "Sisli", en: "Foggy" };
        case 51:
        case 53:
        case 55:
        case 56:
        case 57: return { Icon: CloudRain, tr: "Çisenti", en: "Drizzle" };
        case 61:
        case 63:
        case 65:
        case 66:
        case 67:
        case 80:
        case 81:
        case 82: return { Icon: CloudRain, tr: "Yağmurlu", en: "Rainy" };
        case 71:
        case 73:
        case 75:
        case 77:
        case 85:
        case 86: return { Icon: CloudSnow, tr: "Karlı", en: "Snowy" };
        case 95:
        case 96:
        case 99: return { Icon: CloudLightning, tr: "Gök gürültülü", en: "Thunderstorms" };
        default: return { Icon: Cloud, tr: "Hava durumu", en: "Weather" };
    }
}

function WeatherLine({ language }: { language: "tr" | "en" }) {
    const [weather, setWeather] = useState<CurrentWeather | null>();

    useEffect(() => {
        const controller = new AbortController();

        async function updateWeather() {
            try {
                const response = await fetch(weatherUrl, { signal: controller.signal });
                if (!response.ok) throw new Error("Weather request failed");
                const { current }: { current?: CurrentWeather } = await response.json();
                if (!current || !Number.isFinite(current.temperature_2m) || !Number.isInteger(current.weather_code)) {
                    throw new Error("Invalid weather data");
                }
                if (!controller.signal.aborted) setWeather(current);
            } catch {
                if (!controller.signal.aborted) setWeather(null);
            }
        }

        void updateWeather();
        const timer = window.setInterval(updateWeather, weatherRefresh);
        return () => {
            controller.abort();
            window.clearInterval(timer);
        };
    }, []);

    const tr = language === "tr";
    if (!weather) {
        const status = weather === null
            ? (tr ? "Hava durumu alınamadı" : "Weather unavailable")
            : (tr ? "Hava durumu yükleniyor" : "Loading weather");
        return <p className="desk-weather desk-weather-muted"><Cloud size={16} aria-hidden="true" />{status}</p>;
    }

    const condition = weatherCondition(weather);
    const { Icon } = condition;
    const attribution = tr ? "Hava durumu kaynağı Open-Meteo, CC BY 4.0" : "Weather data from Open-Meteo, CC BY 4.0";
    return <p className="desk-weather">
        <Icon size={17} aria-hidden="true" />
        <strong>{Math.round(weather.temperature_2m)}°C</strong>
        <span>{condition[language]}</span>
        <a href="https://open-meteo.com/en/terms#licence" target="_blank" rel="noreferrer" aria-label={attribution} title={attribution}><Info size={13} aria-hidden="true" /></a>
    </p>;
}

function ClockWidget() {
    const { language } = useLanguage();
    const [now, setNow] = useState<Date | null>(null);
    const locale = language === "tr" ? "tr-TR" : "en-GB";
    const [hours, minutes, seconds] = now?.toLocaleTimeString(locale, {
        timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
    }).split(":") ?? ["–", "–"];

    useEffect(() => {
        const tick = () => setNow(new Date());
        tick();
        const timer = window.setInterval(tick, 1_000);
        return () => window.clearInterval(timer);
    }, []);

    return <div className="desk-widget desk-clock-widget">
        <p className="desk-widget-label"><Clock3 size={15} aria-hidden="true" />{language === "tr" ? "İstanbul saati" : "Istanbul time"}<span className="desk-clock-zone">UTC+3</span></p>
        <time className="desk-widget-value" dateTime={now?.toISOString()}><span>{hours}:{minutes}</span>{seconds && <small aria-hidden="true">{seconds}</small>}</time>
        {now && <p className="desk-widget-caption">{now.toLocaleDateString(locale, { timeZone, weekday: "short", month: "short", day: "numeric" })}</p>}
        <WeatherLine language={language} />
    </div>;
}

export function DesktopWidgets({ projectCount, certificateCount, openProjects, openCertificates, openContact, featured }: {
    projectCount: number;
    certificateCount: number;
    openProjects: () => void;
    openCertificates: () => void;
    openContact: () => void;
    featured?: { title: string; summary: string; image: ReactNode; open: () => void };
}) {
    const { language } = useLanguage();
    const tr = language === "tr";
    return <aside className="desk-widgets" aria-label={tr ? "Masaüstü widget’ları" : "Desktop widgets"}>
        <ClockWidget />
        <div className="desk-widget desk-contact-widget">
            <p className="desk-widget-label"><span className="desk-widget-dot" aria-hidden="true" />{tr ? "İletişim" : "Contact"}</p>
            <strong>{tr ? "Proje ve staj görüşmeleri" : "Project and internship inquiries"}</strong>
            <div className="desk-widget-actions">
                <button className="desk-action desk-action-primary" type="button" onClick={openContact}><Mail size={14} aria-hidden="true" />{tr ? "İletişime geç" : "Get in touch"}</button>
                <button className="desk-action" type="button" onClick={openProjects}>{tr ? "Projeleri gör" : "View projects"}</button>
            </div>
        </div>
        <div className="desk-widget desk-summary-widget">
            <p className="desk-widget-label"><LayoutGrid size={15} aria-hidden="true" />{tr ? "Bir bakışta" : "At a glance"}</p>
            <div className="desk-widget-counts">
                <button type="button" onClick={openProjects}><strong>{projectCount}</strong><span>{tr ? "Proje" : "Projects"}</span></button>
                <button type="button" onClick={openCertificates}><strong>{certificateCount}</strong><span>{tr ? "Sertifika" : "Certificates"}</span></button>
            </div>
        </div>
        {featured && <button type="button" className="desk-widget desk-feature-widget" onClick={featured.open}>
            <span className="desk-widget-label"><Star size={15} aria-hidden="true" />{tr ? "Öne çıkan" : "Featured"}<ArrowUpRight className="desk-feature-arrow" size={14} aria-hidden="true" /></span>
            <span className="desk-feature-body">
                <span className="desk-feature-thumbnail">{featured.image}</span>
                <span className="desk-feature-copy">
                    <strong>{featured.title}</strong>
                    {featured.summary && <span className="desk-widget-caption">{featured.summary}</span>}
                </span>
            </span>
        </button>}
    </aside>;
}
