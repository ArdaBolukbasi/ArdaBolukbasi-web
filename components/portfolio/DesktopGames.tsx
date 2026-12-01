import { useEffect, useRef, useState } from "react";
import { Club, Diamond, Flower2, Grid2X2, Moon, RotateCcw, Send, Shell, Sun, Target, Zap } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { DeskFlightGame } from "./DeskFlightGame";
import { DeskSlingGame } from "./DeskSlingGame";

const games = [
    { id: "memory", en: "Find the pairs", tr: "Çiftleri Bul", Icon: Grid2X2, description: { en: "Match six pairs of cards.", tr: "Altı kart çiftini eşleştir." } },
    { id: "reaction", en: "Catch the light", tr: "Işığı Yakala", Icon: Zap, description: { en: "Test how fast you react.", tr: "Tepki hızını ölç." } },
    { id: "flight", en: "Paper Flight", tr: "Kâğıt Uçak", Icon: Send, description: { en: "Fly through the gaps.", tr: "Uçağı açıklıklardan geçir." } },
    { id: "sling", en: "Slingshot Lab", tr: "Sapan Atölyesi", Icon: Target, description: { en: "Launch Clawd at targets.", tr: "Clawd’u hedeflere fırlat." } },
] as const;

const marks = [
    { Icon: Sun, en: "Sun", tr: "Güneş" },
    { Icon: Moon, en: "Moon", tr: "Ay" },
    { Icon: Diamond, en: "Diamond", tr: "Elmas" },
    { Icon: Flower2, en: "Flower", tr: "Çiçek" },
    { Icon: Shell, en: "Shell", tr: "Deniz kabuğu" },
    { Icon: Club, en: "Club", tr: "Sinek" },
];

type Round = { deck: number[]; open: number[]; matched: number[]; moves: number };

function newRound(): Round {
    const deck = marks.flatMap((_, index) => [index, index]);
    for (let index = deck.length - 1; index > 0; index--) {
        const next = Math.floor(Math.random() * (index + 1));
        [deck[index], deck[next]] = [deck[next], deck[index]];
    }
    return { deck, open: [], matched: [], moves: 0 };
}

function MemoryGame() {
    const { language } = useLanguage();
    const tr = language === "tr";
    const [round, setRound] = useState(newRound);
    const won = round.matched.length === marks.length;

    useEffect(() => {
        const open = round.open;
        if (open.length !== 2) return;
        const timer = window.setTimeout(() => {
            setRound((current) => current.open === open ? { ...current, open: [] } : current);
        }, 800);
        return () => window.clearTimeout(timer);
    }, [round.open]);

    function pick(index: number) {
        setRound((current) => {
            const mark = current.deck[index];
            if (current.open.length === 2 || current.open.includes(index) || current.matched.includes(mark)) return current;
            if (current.open.length === 0) return { ...current, open: [index] };
            if (current.deck[current.open[0]] === mark) {
                return { ...current, open: [], matched: [...current.matched, mark], moves: current.moves + 1 };
            }
            return { ...current, open: [...current.open, index], moves: current.moves + 1 };
        });
    }

    return <section className="desk-game" aria-label={games[0][language]}>
        <div className="desk-game-score">
            <p role="status">{won ? (tr ? `Tebrikler, ${round.moves} hamlede tamamladın!` : `You won in ${round.moves} moves!`) :
                (tr ? `${round.moves} hamle · ${round.matched.length}/${marks.length} çift` : `${round.moves} moves · ${round.matched.length}/${marks.length} pairs`)}</p>
            <button type="button" className="desk-game-reset" onClick={() => setRound(newRound())}><RotateCcw size={15} aria-hidden="true" /> {tr ? "Yeni oyun" : "New game"}</button>
        </div>
        <div className="desk-memory-board" role="group" aria-label={tr ? "Hafıza kartları" : "Memory cards"}>
            {round.deck.map((mark, index) => {
                const matched = round.matched.includes(mark);
                const revealed = matched || round.open.includes(index);
                const { Icon } = marks[mark];
                const position = tr ? `Kart ${index + 1}` : `Card ${index + 1}`;
                const label = revealed ? `${position}, ${marks[mark][language]}${matched ? (tr ? ", eşleşti" : ", matched") : ""}` : position;
                return <button key={index} type="button" data-face={matched ? "matched" : revealed ? "up" : "down"} aria-label={label}
                    aria-disabled={revealed || round.open.length === 2} onClick={() => pick(index)}>
                    {revealed ? <Icon size={25} aria-hidden="true" /> : <span aria-hidden="true">?</span>}
                </button>;
            })}
        </div>
    </section>;
}

type Phase = "idle" | "waiting" | "ready" | "early" | "finished";

const reactionPrompts: Record<Phase, { tr: string; en: string }> = {
    idle: { tr: "Başlat", en: "Start" },
    waiting: { tr: "Bekle…", en: "Wait…" },
    ready: { tr: "Şimdi bas!", en: "Press now!" },
    early: { tr: "Erken bastın. Tekrar dene.", en: "Too early. Try again." },
    finished: { tr: "Tekrar oyna", en: "Play again" },
};

function ReactionGame() {
    const { language } = useLanguage();
    const tr = language === "tr";
    const [phase, setPhase] = useState<Phase>("idle");
    const [score, setScore] = useState<{ last: number; best: number } | null>(null);
    const timer = useRef<number | undefined>(undefined);
    const goTime = useRef(0);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    function play() {
        if (phase === "waiting") {
            window.clearTimeout(timer.current);
            setPhase("early");
        } else if (phase === "ready") {
            const last = Math.round(performance.now() - goTime.current);
            setScore((current) => ({ last, best: Math.min(current?.best ?? last, last) }));
            setPhase("finished");
        } else {
            setPhase("waiting");
            timer.current = window.setTimeout(() => {
                goTime.current = performance.now();
                setPhase("ready");
            }, 1500 + Math.random() * 2500);
        }
    }

    const prompt = reactionPrompts[phase][language];
    return <section className="desk-game" aria-label={games[1][language]}>
        <p className="desk-game-instructions">{tr ? "Başlat’a bas. Alan yeşile dönünce aynı düğmeye olabildiğince hızlı bas." : "Press Start. When the area turns green, press the same button as fast as you can."}</p>
        <button type="button" className="desk-reaction-button" data-phase={phase} onClick={play} onKeyDown={(event) => { if (event.repeat) event.preventDefault(); }}>
            <Zap size={26} aria-hidden="true" /> {prompt}
        </button>
        <p className="desk-game-reaction-score" role="status">{phase === "finished" && score
            ? (tr ? `${score.last} ms · En iyi ${score.best} ms` : `${score.last} ms · Best ${score.best} ms`)
            : prompt}</p>
    </section>;
}

export function DesktopGames() {
    const { language } = useLanguage();
    const [active, setActive] = useState<typeof games[number]["id"] | null>(null);
    return <div className="desk-games">
        <div className="desk-game-list" role="group" aria-label={language === "tr" ? "Oyun seç" : "Choose a game"}>
            {games.map(({ Icon, ...game }) => <button type="button" key={game.id} aria-pressed={active === game.id} onClick={() => setActive(game.id)}>
                <span className="desk-game-icon"><Icon size={23} aria-hidden="true" /></span>
                <span><strong>{game[language]}</strong><small>{game.description[language]}</small></span>
            </button>)}
        </div>
        {active === "memory" && <MemoryGame />}
        {active === "reaction" && <ReactionGame />}
        {active === "flight" && <DeskFlightGame />}
        {active === "sling" && <DeskSlingGame />}
    </div>;
}
