import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const width = 480;
const height = 270;
const floor = 255;
const planeX = 96;
const gateWidth = 31;
const halfGap = 56;

type Gate = { x: number; middle: number; passed: boolean };
type Flight = { y: number; velocity: number; score: number; gates: Gate[] };

function newFlight(): Flight {
    return { y: 138, velocity: -225, score: 0, gates: [{ x: 350, middle: 136, passed: false }] };
}

function paint(ctx: CanvasRenderingContext2D, flight: Flight) {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = "#e7ede2";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#bcccbf";
    ctx.lineWidth = 1;
    for (const y of [48, 92, 136, 180, 224]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
    ctx.fillStyle = "#36594f";
    ctx.fillRect(0, floor, width, height - floor);

    for (const gate of flight.gates) {
        const top = gate.middle - halfGap;
        const bottom = gate.middle + halfGap;
        ctx.fillStyle = "#45675c";
        ctx.fillRect(gate.x, 0, gateWidth, top);
        ctx.fillRect(gate.x, bottom, gateWidth, floor - bottom);
        ctx.fillStyle = "#c8986a";
        ctx.fillRect(gate.x, top - 6, gateWidth, 6);
        ctx.fillRect(gate.x, bottom, gateWidth, 6);
    }

    ctx.save();
    ctx.translate(planeX, flight.y);
    ctx.rotate(Math.max(-.32, Math.min(.47, flight.velocity / 550)));
    ctx.fillStyle = "#9b462d";
    ctx.beginPath();
    ctx.moveTo(17, -2);
    ctx.lineTo(-16, -11);
    ctx.lineTo(-10, 1);
    ctx.lineTo(-15, 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f4c79a";
    ctx.beginPath();
    ctx.moveTo(-10, 1);
    ctx.lineTo(12, -1);
    ctx.stroke();
    ctx.restore();
}

export function DeskFlightGame() {
    const { language } = useLanguage();
    const tr = language === "tr";
    const canvas = useRef<HTMLCanvasElement>(null);
    const flight = useRef<Flight | null>(null);
    const [phase, setPhase] = useState<"idle" | "playing" | "finished">("idle");
    const [score, setScore] = useState(0);
    const [best, setBest] = useState(0);

    useEffect(() => {
        const context = canvas.current?.getContext("2d");
        if (!context) return;
        const ctx = context;
        const current = flight.current ?? newFlight();
        paint(ctx, current);
        if (phase !== "playing") return;
        let last = 0;
        let frame = 0;

        function tick(now: number) {
            const elapsed = last && !document.hidden ? Math.min((now - last) / 1000, .032) : 0;
            last = now;
            current.velocity += 680 * elapsed;
            current.y += current.velocity * elapsed;
            const speed = Math.min(205, 125 + current.score * 4);

            for (const gate of current.gates) {
                gate.x -= speed * elapsed;
                if (!gate.passed && gate.x + gateWidth < planeX - 11) {
                    gate.passed = true;
                    current.score += 1;
                    setScore(current.score);
                }
            }
            current.gates = current.gates.filter((gate) => gate.x + gateWidth > 0);
            if ((current.gates.at(-1)?.x ?? 0) < width - 164) {
                current.gates.push({ x: width, middle: 92 + Math.random() * 78, passed: false });
            }
            const hitGate = current.gates.some((gate) => planeX + 11 > gate.x && planeX - 11 < gate.x + gateWidth
                && (current.y - 7 < gate.middle - halfGap || current.y + 7 > gate.middle + halfGap));
            paint(ctx, current);
            if (current.y < 7 || current.y > floor - 7 || hitGate) {
                setBest((previous) => Math.max(previous, current.score));
                setPhase("finished");
                return;
            }
            frame = requestAnimationFrame(tick);
        }

        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [phase]);

    function fly() {
        if (phase === "playing" && flight.current) {
            flight.current.velocity = -225;
            return;
        }
        flight.current = newFlight();
        setScore(0);
        setPhase("playing");
    }

    const action = phase === "playing" ? (tr ? "Yüksel" : "Fly up") : phase === "finished"
        ? (tr ? "Tekrar uç" : "Fly again") : (tr ? "Uçuşa başla" : "Start flight");
    return <section className="desk-game" aria-label={tr ? "Kâğıt Uçak" : "Paper Flight"}>
        <p className="desk-game-instructions">{tr ? "Alana dokun veya boşluk tuşuna bas. Uçağı açıklıklardan geçir." : "Tap the field or press Space. Fly the plane through the gaps."}</p>
        <div className="desk-flight-score"><span>{tr ? "Puan" : "Score"} <strong>{score}</strong></span><span>{tr ? "En iyi" : "Best"} <strong>{Math.max(best, score)}</strong></span></div>
        <button type="button" className="desk-flight-field" aria-label={action} onClick={fly} onKeyDown={(event) => { if (event.repeat) event.preventDefault(); }}>
            <canvas ref={canvas} width={width * 2} height={height * 2} aria-hidden="true" />
            {phase !== "playing" && <span><strong>{action}</strong></span>}
        </button>
        {phase === "finished" && <p role="status">{tr ? `Uçuş bitti. Puanın ${score}.` : `Flight over. You scored ${score}.`}</p>}
    </section>;
}
