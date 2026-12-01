import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

type Point = { x: number; y: number };
type Crate = Point & { width: number; height: number };
type Field = { targets: readonly Point[]; crates: readonly Crate[] };
type Shot = Field & { position: Point; speed: Point };
type Round = Field & { attempts: number };

const width = 560;
const height = 292;
const floor = 264;
const gravity = 410;
const anchor = { x: 87, y: 210 };
const tokenRadius = 14;
const targetRadius = 16;
const maxPull = 78;
const levels: Field[] = [
    { targets: [{ x: 346, y: 210 }, { x: 471, y: 232 }], crates: [] },
    { targets: [{ x: 351, y: 235 }, { x: 452, y: 151 }, { x: 489, y: 232 }],
        crates: [{ x: 301, y: 213, width: 30, height: 51 }, { x: 436, y: 171, width: 35, height: 19 }] },
    { targets: [{ x: 317, y: 140 }, { x: 412, y: 232 }, { x: 494, y: 176 }],
        crates: [{ x: 300, y: 161, width: 34, height: 18 }, { x: 372, y: 179, width: 25, height: 85 },
            { x: 479, y: 197, width: 33, height: 18 }] },
    { targets: [{ x: 273, y: 160 }, { x: 344, y: 184 }, { x: 419, y: 209 }, { x: 499, y: 233 }],
        crates: [{ x: 253, y: 186, width: 39, height: 26 }, { x: 325, y: 210, width: 40, height: 25 },
            { x: 399, y: 235, width: 41, height: 29 }] },
    { targets: [{ x: 337, y: 109 }, { x: 407, y: 231 }, { x: 474, y: 144 }],
        crates: [{ x: 315, y: 135, width: 43, height: 129 }, { x: 452, y: 170, width: 44, height: 94 }] },
    { targets: [{ x: 260, y: 228 }, { x: 354, y: 143 }, { x: 419, y: 173 }, { x: 508, y: 233 }],
        crates: [{ x: 224, y: 219, width: 22, height: 45 }, { x: 329, y: 169, width: 46, height: 23 },
            { x: 396, y: 199, width: 46, height: 23 }, { x: 460, y: 213, width: 23, height: 51 }] },
    { targets: [{ x: 305, y: 118 }, { x: 385, y: 122 }, { x: 463, y: 134 }, { x: 512, y: 234 }],
        crates: [{ x: 279, y: 144, width: 52, height: 19 }, { x: 358, y: 148, width: 54, height: 19 },
            { x: 436, y: 160, width: 54, height: 19 }, { x: 437, y: 215, width: 26, height: 49 }] },
    { targets: [{ x: 251, y: 168 }, { x: 338, y: 111 }, { x: 398, y: 235 }, { x: 455, y: 174 }, { x: 518, y: 228 }],
        crates: [{ x: 229, y: 194, width: 43, height: 70 }, { x: 317, y: 137, width: 42, height: 21 },
            { x: 360, y: 216, width: 24, height: 48 }, { x: 433, y: 200, width: 43, height: 64 }] },
];

function startRound(level: number): Round {
    return { ...levels[level], attempts: 4 };
}

function launchSpeed(pull: Point): Point {
    return { x: (anchor.x - pull.x) * 7.2, y: (anchor.y - pull.y) * 7.2 };
}

function advanceShot(shot: Shot, dt: number): Shot {
    const speed = { x: shot.speed.x, y: shot.speed.y + gravity * dt };
    const position = { x: shot.position.x + speed.x * dt, y: shot.position.y + shot.speed.y * dt + gravity * dt * dt / 2 };
    const targets = shot.targets.filter((target) => Math.hypot(target.x - position.x, target.y - position.y) > tokenRadius + targetRadius);
    const crates = shot.crates.filter((crate) => {
        const x = Math.max(crate.x, Math.min(crate.x + crate.width, position.x));
        const y = Math.max(crate.y, Math.min(crate.y + crate.height, position.y));
        return Math.hypot(x - position.x, y - position.y) > tokenRadius;
    });
    if (crates.length < shot.crates.length) {
        speed.x *= .77;
        speed.y *= .85;
    }
    return { position, speed, targets, crates };
}

function outOfBounds({ position }: Shot) {
    return position.x >= width + tokenRadius || position.y + tokenRadius >= floor;
}

function controlsPull(angle: number, power: number): Point {
    const distance = maxPull * power / 100;
    const radians = angle * Math.PI / 180;
    return { x: anchor.x - distance * Math.cos(radians), y: anchor.y + distance * Math.sin(radians) };
}

export function DeskSlingGame() {
    const { language } = useLanguage();
    const tr = language === "tr";
    const board = useRef<SVGSVGElement>(null);
    const pointer = useRef<number | null>(null);
    const simulation = useRef<Shot | null>(null);
    const gridId = useId();
    const [level, setLevel] = useState(0);
    const [round, setRound] = useState(() => startRound(0));
    const [flight, setFlight] = useState<Shot | null>(null);
    const [aim, setAim] = useState<Point | null>(null);
    const [angle, setAngle] = useState(27);
    const [power, setPower] = useState(80);
    const [usingControls, setUsingControls] = useState(false);
    const flying = flight !== null;
    const won = round.targets.length === 0;
    const lost = !flying && round.attempts === 0 && !won;
    const canShoot = !flying && !won && !lost;
    const field = flight ?? round;
    const pullPoint = aim ?? (usingControls && canShoot ? controlsPull(angle, power) : null);
    const position = flight?.position ?? pullPoint ?? anchor;

    useEffect(() => {
        if (!flying) return;
        let frame = 0;
        let last = performance.now();

        function tick(now: number) {
            let shot = simulation.current;
            if (!shot) return;
            const elapsed = Math.min((now - last) / 1000, .04);
            last = now;
            const steps = Math.max(1, Math.ceil(elapsed * 120));
            for (let step = 0; step < steps; step++) {
                shot = advanceShot(shot, elapsed / steps);
                if (!shot.targets.length || outOfBounds(shot)) {
                    const { targets, crates } = shot;
                    simulation.current = null;
                    setRound((current) => ({ ...current, targets, crates }));
                    setFlight(null);
                    return;
                }
            }
            simulation.current = shot;
            setFlight(shot);
            frame = requestAnimationFrame(tick);
        }

        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [flying]);

    function reset(next: number) {
        simulation.current = null;
        pointer.current = null;
        setAim(null);
        setFlight(null);
        setLevel(next);
        setRound(startRound(next));
    }

    function fire(pull: Point) {
        if (!canShoot || simulation.current || Math.hypot(anchor.x - pull.x, anchor.y - pull.y) < 8) return;
        const shot = { targets: round.targets, crates: round.crates, position: anchor, speed: launchSpeed(pull) };
        simulation.current = shot;
        setRound((current) => ({ ...current, attempts: current.attempts - 1 }));
        setFlight(shot);
    }

    function boardPoint(event: PointerEvent<SVGSVGElement>) {
        const transform = board.current?.getScreenCTM()?.inverse();
        return transform ? new DOMPoint(event.clientX, event.clientY).matrixTransform(transform) : anchor;
    }

    function limitPull(point: Point) {
        const dx = Math.min(0, point.x - anchor.x);
        const dy = point.y - anchor.y;
        const scale = Math.min(1, maxPull / (Math.hypot(dx, dy) || 1));
        return { x: anchor.x + dx * scale, y: Math.min(floor - tokenRadius, anchor.y + dy * scale) };
    }

    function grab(event: PointerEvent<SVGSVGElement>) {
        const point = boardPoint(event);
        if (!canShoot || event.button !== 0 || pointer.current !== null || Math.hypot(point.x - position.x, point.y - position.y) > 48) return;
        pointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        setUsingControls(false);
        setAim(limitPull(point));
    }

    function release(event: PointerEvent<SVGSVGElement>) {
        if (pointer.current !== event.pointerId) return;
        pointer.current = null;
        setAim(null);
        fire(limitPull(boardPoint(event)));
    }

    const status = won ? (tr ? "Tüm hedefler vuruldu!" : "All targets cleared!")
        : lost ? (tr ? "Atış hakkın bitti." : "Out of shots.")
        : (tr ? `${round.attempts} atış kaldı` : `${round.attempts} shots left`);
    const previewSpeed = pullPoint && launchSpeed(pullPoint);

    return <section className="desk-game desk-sling-game" aria-label={tr ? "Sapan Atölyesi" : "Slingshot Lab"}>
        <div className="desk-game-score">
            <p role="status">{tr ? "Bölüm" : "Level"} {level + 1}/{levels.length} · {status}</p>
            <button className="desk-game-reset" type="button" onClick={() => reset(level)}><RotateCcw size={15} aria-hidden="true" />{tr ? "Yeniden dene" : "Retry"}</button>
        </div>
        <p className="desk-game-instructions">{tr ? "Clawd’u geri çek, nişan al ve hedeflere fırlat." : "Pull Clawd back, aim, and release to hit the targets."}</p>
        <svg ref={board} className="desk-sling-field" viewBox={`0 0 ${width} ${height}`} role="img"
            aria-label={tr ? `Atış alanı, ${field.targets.length} hedef` : `Launch field, ${field.targets.length} targets`}
            onPointerDown={grab}
            onPointerMove={(event) => { if (pointer.current === event.pointerId) setAim(limitPull(boardPoint(event))); }}
            onPointerUp={release}
            onLostPointerCapture={(event) => { if (pointer.current === event.pointerId) { pointer.current = null; setAim(null); } }}>
            <defs><pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M 24 0 H 0 V 24" fill="none" stroke="#c6d3c5" strokeWidth="1" /></pattern></defs>
            <rect width={width} height={floor} fill={`url(#${gridId})`} />
            <rect y={floor} width={width} height={height - floor} fill="#395a4d" />
            <path d="M0 264H560" stroke="#23463b" strokeWidth="3" />
            {field.crates.map((crate) => <g key={crate.x}>
                <rect x={crate.x} y={crate.y} width={crate.width} height={crate.height} rx="3" fill="#d2ad82" stroke="#875e37" strokeWidth="2" />
                <path d={`M${crate.x + 5} ${crate.y + 5}l${crate.width - 10} ${crate.height - 10}m0 ${10 - crate.height}l${10 - crate.width} ${crate.height - 10}`} stroke="#875e37" opacity=".65" />
            </g>)}
            {field.targets.map((target) => <g key={target.x} transform={`translate(${target.x} ${target.y})`}>
                <path d="M-10 16H10L14 26H-14Z" fill="#48675b" />
                <circle r={targetRadius} fill="#31574b" stroke="#193e34" strokeWidth="2" />
                <circle r="10" fill="#d6e3c9" /><circle r="4" fill="#31574b" />
            </g>)}
            {previewSpeed && Array.from({ length: 14 }, (_, index) => {
                const seconds = (index + 1) * .1;
                const x = anchor.x + previewSpeed.x * seconds;
                const y = anchor.y + previewSpeed.y * seconds + gravity * seconds * seconds / 2;
                return y < floor && x < width && <circle key={index} cx={x} cy={y} r="2.5" fill="#a4573f" opacity={1 - index / 17} />;
            })}
            <path d="M87 264V232L67 211M87 232L106 211" fill="none" stroke="#61462f" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            {!flying && canShoot && <path d={`M67 209 L${position.x} ${position.y} L106 209`} fill="none" stroke="#935945" strokeWidth="4" strokeLinecap="round" />}
            {(canShoot || flying) && <g className={canShoot ? "desk-sling-token" : undefined} transform={`translate(${position.x} ${position.y})`}>
                {canShoot && <circle r="22" fill="#fffbef" stroke="#bd987c" strokeWidth="2" />}
                <image href="/portfolio/clawd.png" x="-19" y="-15" width="38" height="30" style={{ imageRendering: "pixelated" }} />
            </g>}
        </svg>
        {won ? <button type="button" className="portfolio-button desk-sling-next" onClick={() => reset((level + 1) % levels.length)}>
            {level + 1 < levels.length ? (tr ? "Sonraki bölüm" : "Next level") : (tr ? "Baştan oyna" : "Play again")} <ArrowRight size={16} aria-hidden="true" />
        </button> : <details className="desk-sling-controls" onToggle={(event) => setUsingControls(event.currentTarget.open)}>
            <summary>{tr ? "Açı ve güç kontrolleri" : "Angle and power controls"}</summary>
            <div>
                <label>{tr ? "Açı" : "Angle"} <output>{angle}°</output><input type="range" min="0" max="78" value={angle} disabled={!canShoot} onChange={(event) => { setAngle(event.currentTarget.valueAsNumber); setUsingControls(true); }} /></label>
                <label>{tr ? "Güç" : "Power"} <output>{power}%</output><input type="range" min="20" max="100" value={power} disabled={!canShoot} onChange={(event) => { setPower(event.currentTarget.valueAsNumber); setUsingControls(true); }} /></label>
                <button className="desk-game-reset" type="button" disabled={!canShoot} onClick={() => fire(controlsPull(angle, power))}>{tr ? "Fırlat" : "Launch"}</button>
            </div>
        </details>}
    </section>;
}
