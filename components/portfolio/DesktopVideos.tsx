import { useState } from "react";
import { Film, Play } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { PortfolioVideo } from "@/types/video";

export function DesktopVideos({ videos }: { videos: PortfolioVideo[] }) {
    const { language } = useLanguage();
    const tr = language === "tr";
    const [selected, setSelected] = useState(videos[0]?.src);
    const active = videos.find((video) => video.src === selected) ?? videos[0];

    if (!active) {
        return <div className="desk-videos-empty">
            <Film size={31} aria-hidden="true" />
            <p>{tr ? "Henüz video eklenmedi." : "No videos have been added yet."}</p>
        </div>;
    }

    return <div className="desk-video-library">
        <div className="desk-video-stage">
            <h2>{active.title[language]}</h2>
            <video key={active.src} controls playsInline preload="metadata" src={active.src} poster={active.poster} aria-label={active.title[language]}>
                {tr ? "Tarayıcın bu videoyu oynatamıyor." : "Your browser cannot play this video."}
            </video>
        </div>
        {videos.length > 1 && <ul className="desk-video-list" aria-label={tr ? "Video listesi" : "Video list"}>
            {videos.map((video) => <li key={video.src}>
                <button type="button" aria-pressed={video.src === active.src} onClick={() => setSelected(video.src)}>
                    <Play size={15} aria-hidden="true" />{video.title[language]}
                </button>
            </li>)}
        </ul>}
    </div>;
}
