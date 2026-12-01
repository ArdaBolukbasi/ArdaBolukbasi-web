import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { appIconAt, DeskCatBowl, type Bowl, type BowlPosition } from "./DeskCatBowl";

type Visit = "eating" | "drinking";
type Mood = "idle" | "walking" | "sleeping" | "held" | "landing" | "perching" | "perched" | "jumping" | "awake" | "bowl-leap" | "bowl-push" | Visit;
type Walk = { ratio: number; speed: number; arrival: "idle" | Visit };
type Grab = { id: number; startX: number; startY: number; x: number; y: number; moved: boolean };
type Stroke = { x: number; time: number; direction: number };
type Animation = ReturnType<typeof animate>;
type BowlMove = { id: Bowl; position: BowlPosition; animations: Animation[] };

const bowls = [
    { id: "food", position: .27, visit: "eating", tr: "Mama kabı", en: "Food bowl" },
    { id: "water", position: .74, visit: "drinking", tr: "Su kabı", en: "Water bowl" },
] as const;
const catRightGap = 16;

function between(min: number, max: number) {
    return min + Math.random() * (max - min);
}

function bowlOnDock(position: number, laneWidth: number) {
    const edge = 20 / Math.max(laneWidth, 40) * 100;
    return Math.max(edge, Math.min(100 - edge, position));
}

export function DeskCat() {
    const { language } = useLanguage();
    const tr = language === "tr";
    const reduced = useReducedMotion();
    const lane = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    const measuredRange = useRef(0);
    const grab = useRef<Grab | null>(null);
    const perch = useRef<HTMLElement | null>(null);
    const stroke = useRef<Stroke | null>(null);
    const lastPet = useRef(-Infinity);
    const skipClick = useRef(false);
    const motionControl = useRef<{ stop: () => void } | null>(null);
    const bowlMove = useRef<BowlMove | null>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const foodX = useMotionValue(bowls[0].position * 100);
    const foodY = useMotionValue(0);
    const waterX = useMotionValue(bowls[1].position * 100);
    const waterY = useMotionValue(0);
    const [range, setRange] = useState(0);
    const [mood, setMood] = useState<Mood>("idle");
    const [facing, setFacing] = useState<1 | -1>(1);
    const [walk, setWalk] = useState<Walk>({ ratio: 0, speed: 45, arrival: "idle" });
    const [hearts, setHearts] = useState(0);
    const [movingBowl, setMovingBowl] = useState<Bowl | null>(null);
    const airborne = mood === "held" || mood === "perching" || mood === "perched" || mood === "jumping" || mood === "landing";

    useEffect(() => {
        const track = lane.current;
        const cat = button.current;
        if (!track || !cat) return;
        const measure = () => {
            const bounds = track.getBoundingClientRect();
            const right = Math.min(bounds.right, document.documentElement.clientWidth - catRightGap);
            const width = Math.max(0, right - bounds.left - cat.offsetWidth);
            if (width === measuredRange.current) return;
            const fraction = measuredRange.current ? Math.max(0, Math.min(1, x.get() / measuredRange.current)) : 0;
            measuredRange.current = width;
            x.jump(width * fraction);
            const transfer = bowlMove.current;
            if (transfer?.animations.length) {
                transfer.animations.forEach((animation) => animation.stop());
                bowlMove.current = null;
                transfer.position.y.jump(0);
                y.jump(0);
                setMovingBowl(null);
                setMood("awake");
            } else {
                setMood((current) => current === "perched" || current === "perching" ? "landing" : current);
            }
            if (bowlMove.current?.id !== "food") foodX.jump(bowlOnDock(foodX.get(), track.clientWidth));
            if (bowlMove.current?.id !== "water") waterX.jump(bowlOnDock(waterX.get(), track.clientWidth));
            setRange(width);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(track);
        return () => {
            observer.disconnect();
            bowlMove.current?.animations.forEach((animation) => animation.stop());
            bowlMove.current = null;
        };
    }, [foodX, waterX, x, y]);

    const goTo = useCallback((target: number, arrival: Walk["arrival"], direction: 1 | -1 = target >= x.get() ? 1 : -1) => {
        const ratio = range ? Math.max(0, Math.min(1, target / range)) : 0;
        setFacing(direction);
        setWalk({ ratio, speed: between(29, 105), arrival });
        setMood("walking");
    }, [range, x]);

    const visitBowl = useCallback((id: Bowl) => {
        const station = id === "food" ? bowls[0] : bowls[1];
        const catWidth = button.current?.offsetWidth ?? 52;
        const position = id === "food" ? foodX.get() : waterX.get();
        const center = position / 100 * (lane.current?.clientWidth ?? range + catWidth);
        const direction = x.get() + catWidth / 2 <= center ? 1 : -1;
        goTo(center - catWidth * (direction === 1 ? .73 : .27), station.visit, direction);
    }, [foodX, goTo, range, waterX, x]);

    useEffect(() => {
        if (movingBowl || mood === "held") return;
        if (mood === "walking" || mood === "landing" || mood === "perching" || mood === "jumping") {
            const walking = mood === "walking";
            const jumping = mood === "jumping";
            const bounds = lane.current?.getBoundingClientRect();
            const landingSpot = mood === "perching" && perch.current?.getClientRects().length ? perch.current.getBoundingClientRect() : null;
            const canPerch = !!(bounds && landingSpot);
            const targetX = bounds && landingSpot
                ? landingSpot.left + (landingSpot.width - (button.current?.offsetWidth ?? 0)) / 2 - bounds.left
                : walking ? walk.ratio * range : Math.max(0, Math.min(range, x.get()));
            const targetY = bounds && landingSpot ? landingSpot.top - bounds.top : 0;
            const startY = y.get();
            const fallDuration = jumping ? 1.35 : Math.max(.55, Math.min(1.15, -startY / 290));
            const walkSpeed = walk.speed * Math.max(1, range / 580);
            const duration = walking ? Math.max(.28, Math.min(12, Math.abs(targetX - x.get()) / walkSpeed)) : canPerch ? .28 : fallDuration;
            const horizontal = animate(x, targetX, {
                duration: reduced ? 0 : duration,
                ease: walking ? "linear" : "easeInOut",
                onComplete: walking ? () => setMood(walk.arrival) : undefined,
            });
            const settled = () => setMood(canPerch ? "perched" : "awake");
            const vertical = walking ? null : jumping && !reduced
                ? animate(y, [startY, startY - 17, -3, 0], { duration, times: [0, .19, .9, 1], ease: ["easeOut", "easeInOut", "easeOut"], onComplete: settled })
                : animate(y, targetY, { duration: reduced ? 0 : duration, ease: "easeOut", onComplete: settled });
            const stop = () => { horizontal.stop(); vertical?.stop(); };
            motionControl.current = { stop };
            return () => { stop(); motionControl.current = null; };
        }
        const pause = mood === "perched" ? 2800
            : mood === "sleeping" ? between(6500, 13500)
                : mood === "eating" || mood === "drinking" ? between(2300, 4900)
                    : mood === "awake" ? 1500 : between(1500, 5200);
        const advance = () => {
            if (grab.current) {
                timer = window.setTimeout(advance, 350);
                return;
            }
            if (mood === "perched") {
                setMood("jumping");
            } else if (mood !== "idle") {
                setMood("idle");
            } else {
                const choice = Math.random();
                if (choice < .19 || reduced || range < 1) setMood("sleeping");
                else if (choice < .33) visitBowl("food");
                else if (choice < .46) visitBowl("water");
                else if (choice < .62) timer = window.setTimeout(advance, between(1700, 4200));
                else {
                    const direction = x.get() > range - 22 ? -1 : x.get() < 22 || Math.random() < .5 ? 1 : -1;
                    const distance = between(24, Math.max(55, range * .48));
                    goTo(choice > .93 ? (direction === 1 ? range : 0) : x.get() + distance * direction, "idle", direction);
                }
            }
        };
        let timer = window.setTimeout(advance, pause);
        return () => window.clearTimeout(timer);
    }, [goTo, mood, movingBowl, range, reduced, visitBowl, walk, x, y]);

    function petCat() {
        if (bowlMove.current) return;
        if (mood === "held" || mood === "landing" || mood === "jumping") return;
        if (mood !== "perched" && mood !== "perching") {
            motionControl.current?.stop();
            setMood("awake");
        }
        setHearts((count) => count + 1);
    }

    function followStroke(event: PointerEvent<HTMLButtonElement>) {
        if (event.pointerType !== "mouse" || event.buttons !== 0) return;
        const time = performance.now();
        const previous = stroke.current;
        if (!previous || time - previous.time > 420) {
            stroke.current = { x: event.clientX, time, direction: 0 };
            return;
        }
        const distance = event.clientX - previous.x;
        if (Math.abs(distance) < 8) return;
        const direction = Math.sign(distance);
        stroke.current = { x: event.clientX, time, direction };
        if (previous.direction && previous.direction !== direction && time - lastPet.current > 700) {
            lastPet.current = time;
            petCat();
        }
    }

    function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
        if (event.button !== 0 || grab.current || bowlMove.current) return;
        skipClick.current = false;
        if (mood === "walking") motionControl.current?.stop();
        grab.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: x.get(), y: y.get(), moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
        const grip = grab.current;
        if (!grip) {
            followStroke(event);
            return;
        }
        const bounds = lane.current?.getBoundingClientRect();
        if (grip.id !== event.pointerId || !bounds) return;
        const dx = event.clientX - grip.startX;
        const dy = event.clientY - grip.startY;
        if (!grip.moved && Math.hypot(dx, dy) < 5) return;
        if (!grip.moved) {
            grip.moved = true;
            skipClick.current = true;
            motionControl.current?.stop();
            setMood("held");
        }
        const left = -bounds.left;
        const right = document.documentElement.clientWidth - catRightGap - bounds.left - event.currentTarget.offsetWidth;
        x.set(Math.max(left, Math.min(right, grip.x + dx)));
        y.set(Math.max(48 - bounds.top, Math.min(-7, grip.y + dy - 10)));
    }

    function endGrab(event: PointerEvent<HTMLButtonElement>) {
        const grip = grab.current;
        if (!grip || grip.id !== event.pointerId) return;
        grab.current = null;
        if (grip.moved) {
            perch.current = event.type === "pointerup" && lane.current ? appIconAt(lane.current, event.clientX, event.clientY) : null;
            setMood(perch.current ? "perching" : "landing");
        } else if (mood !== "perched" && mood !== "perching" && mood !== "landing" && mood !== "jumping" && mood !== "held") {
            setMood("awake");
        }
    }

    function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (grab.current || bowlMove.current) return;
        if (event.key === "ArrowUp") {
            event.preventDefault();
            motionControl.current?.stop();
            setMood("held");
            y.set(-55);
        } else if (mood === "held" && ["ArrowDown", "Escape"].includes(event.key)) {
            event.preventDefault();
            setMood("landing");
        } else if (mood === "held" && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
            event.preventDefault();
            const offset = event.key === "ArrowLeft" ? -16 : 16;
            x.set(Math.max(0, Math.min(range, x.get() + offset)));
        }
    }

    function pickUpBowl(id: Bowl, position: BowlPosition) {
        if (airborne || grab.current || bowlMove.current) return false;
        motionControl.current?.stop();
        bowlMove.current = { id, position, animations: [] };
        setMovingBowl(id);
        setMood("idle");
        return true;
    }

    async function dropBowl(id: Bowl, icon: HTMLElement | null) {
        const move = bowlMove.current;
        const dock = lane.current?.getBoundingClientRect();
        if (!move || move.id !== id || !dock?.width) return;
        const position = move.position;
        const iconBox = icon?.getBoundingClientRect();

        const play = async (...animations: Animation[]) => {
            move.animations = animations;
            await Promise.all(animations);
            return bowlMove.current === move;
        };

        const duration = (seconds: number) => reduced ? 0 : seconds;
        const finish = () => {
            bowlMove.current = null;
            setMovingBowl(null);
        };

        if (!iconBox?.width) {
            if (!await play(
                animate(position.x, bowlOnDock(position.x.get(), dock.width), { duration: duration(.7) }),
                animate(position.y, 0, { duration: duration(.85), ease: "easeInOut" }),
            )) return;
            finish();
            setMood("awake");
            return;
        }

        const iconY = iconBox.top - dock.top;
        const iconCenter = iconBox.left + iconBox.width / 2 - dock.left;
        if (!await play(
            animate(position.x, iconCenter / dock.width * 100, { duration: duration(.3) }),
            animate(position.y, iconY, { duration: duration(.3), ease: "easeOut" }),
        )) return;

        const catWidth = button.current?.offsetWidth ?? 52;
        const side = iconCenter >= catWidth + 14 ? 1 : -1;
        const catBesideBowl = Math.max(0, Math.min(range, iconCenter - catWidth / 2 - side * 31));
        setFacing(side);
        setMood("bowl-leap");
        if (!await play(
            animate(x, catBesideBowl, { duration: duration(.85), ease: "easeInOut" }),
            animate(y, [0, iconY - 29, iconY], { duration: duration(.85), times: [0, .76, 1], ease: ["easeOut", "easeInOut"] }),
        )) return;

        setMood("bowl-push");
        const floor = bowlOnDock((iconCenter + side * 38) / dock.width * 100, dock.width);
        if (!await play(
            animate(position.x, floor, { duration: duration(1), delay: duration(.19), ease: "easeOut" }),
            animate(position.y, 0, { duration: duration(1), delay: duration(.19), ease: "easeInOut" }),
        )) return;

        setMood("jumping");
        const floorX = Math.max(0, Math.min(range, floor / 100 * dock.width - catWidth * (side === 1 ? .73 : .27)));
        if (!await play(
            animate(x, floorX, { duration: duration(1.35), ease: "easeInOut" }),
            animate(y, [iconY, iconY - 17, -3, 0], { duration: duration(1.35), times: [0, .19, .9, 1], ease: ["easeOut", "easeInOut", "easeOut"] }),
        )) return;
        finish();
        setMood(id === "food" ? "eating" : "drinking");
    }

    const label = tr
        ? (mood === "sleeping" ? "Kediyi uyandır" : "Masaüstü kedisi")
        : (mood === "sleeping" ? "Wake the cat" : "Desktop cat");
    return <div ref={lane} className="desk-cat-lane">
        {bowls.map((bowl) => {
            const position = bowl.id === "food" ? { x: foodX, y: foodY } : { x: waterX, y: waterY };
            return <DeskCatBowl key={bowl.id} id={bowl.id} label={bowl[language]} position={position}
                title={tr ? "Sürükle ve bırak. Kediyi çağırmak için dokun." : "Drag to move. Tap to call the cat."}
                serving={mood === bowl.visit} moving={movingBowl === bowl.id} disabled={airborne || movingBowl !== null}
                onPickUp={() => pickUpBowl(bowl.id, position)} onDrop={(icon) => { void dropBowl(bowl.id, icon); }}
                onCall={() => { if (!bowlMove.current) visitBowl(bowl.id); }} />;
        })}
        <motion.button ref={button} type="button" className="desk-cat" data-mood={mood} style={{ x, y }} aria-label={label}
            title={tr ? "Sevmek için imleci sağa sola oynat. Tutup kaldır veya bir uygulamaya bırak." : "Wiggle the pointer to pet. Lift the cat or drop it on an app."}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endGrab} onPointerCancel={endGrab} onLostPointerCapture={endGrab}
            onPointerLeave={() => { stroke.current = null; }}
            onKeyDown={onKeyDown} onBlur={() => { if (mood === "held" && !grab.current) setMood("landing"); }}
            onClick={(event) => {
                if (skipClick.current && event.detail > 0) return;
                if (mood === "held") setMood("landing");
                else petCat();
            }}>
            <span className="desk-cat-figure" data-facing={facing} aria-hidden="true">
                <i className="desk-cat-tail" /><i className="desk-cat-body" /><i className="desk-cat-paws" /><i className="desk-cat-front-paw" />
                <span className="desk-cat-head"><i className="desk-cat-eyes" /></span>
            </span>
            <span className="desk-cat-reaction" aria-hidden="true">{mood === "sleeping" ? "zZ" : mood === "held" ? "!" : ""}</span>
            {hearts > 0 && <span key={hearts} className="desk-cat-hearts" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span>}
        </motion.button>
    </div>;
}
