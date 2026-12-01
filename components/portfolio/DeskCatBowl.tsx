import { useRef, type PointerEvent } from "react";
import { motion, useMotionTemplate, type MotionValue } from "framer-motion";

export type Bowl = "food" | "water";
export type BowlPosition = { x: MotionValue<number>; y: MotionValue<number> };

export function appIconAt(lane: HTMLElement, x: number, y: number) {
    const workspace = lane.closest(".desk-shell")?.querySelector(".desk-workspace");
    const visible = workspace?.getBoundingClientRect();
    if (!visible || y < visible.top || y >= visible.bottom) return null;
    const icons = workspace?.querySelectorAll<HTMLElement>(".desk-icons > :is(button, a) > span");
    return Array.from(icons ?? []).find((icon) => {
        const bounds = icon.parentElement?.getBoundingClientRect();
        return bounds && bounds.width > 0 && x >= bounds.left && x <= bounds.right && y >= bounds.top - 10 && y <= bounds.bottom;
    }) ?? null;
}

type Props = {
    id: Bowl;
    label: string;
    title: string;
    position: BowlPosition;
    serving: boolean;
    moving: boolean;
    disabled: boolean;
    onPickUp: () => boolean;
    onDrop: (icon: HTMLElement | null) => void;
    onCall: () => void;
};

export function DeskCatBowl({ id, label, title, position, serving, moving, disabled, onPickUp, onDrop, onCall }: Props) {
    const left = useMotionTemplate`${position.x}%`;
    const pointer = useRef<{ id: number; x: number; y: number; origin: number; lifted: boolean } | null>(null);
    const suppressClick = useRef(false);

    function start(event: PointerEvent<HTMLButtonElement>) {
        if (event.button !== 0 || disabled || pointer.current) return;
        suppressClick.current = false;
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: position.x.get(), lifted: false };
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function move(event: PointerEvent<HTMLButtonElement>) {
        const grab = pointer.current;
        const lane = event.currentTarget.parentElement;
        const bounds = lane?.getBoundingClientRect();
        if (!grab || event.pointerId !== grab.id || !bounds?.width) return;
        const dx = event.clientX - grab.x;
        const dy = event.clientY - grab.y;
        if (!grab.lifted) {
            if (Math.hypot(dx, dy) < 5) return;
            suppressClick.current = true;
            if (!onPickUp()) return;
            grab.lifted = true;
        }
        const half = event.currentTarget.offsetWidth / 2;
        const center = Math.max(half, Math.min(document.documentElement.clientWidth - half, bounds.left + grab.origin * bounds.width / 100 + dx));
        position.x.set((center - bounds.left) / bounds.width * 100);
        position.y.set(Math.max(30 - bounds.top, Math.min(-8, dy - 11)));
    }

    function drop(event: PointerEvent<HTMLButtonElement>) {
        const grab = pointer.current;
        if (!grab || event.pointerId !== grab.id) return;
        pointer.current = null;
        const lane = event.currentTarget.parentElement;
        if (grab.lifted) onDrop(event.type === "pointerup" && lane ? appIconAt(lane, event.clientX, event.clientY) : null);
    }

    return <motion.button type="button" className="desk-cat-bowl" data-bowl={id} data-serving={serving} data-moving={moving}
        style={{ left, y: position.y }} aria-label={label} title={title} aria-disabled={disabled}
        onPointerDown={start} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop}
        onClick={(event) => { if (!disabled && (!suppressClick.current || event.detail === 0)) onCall(); }}>
        <span aria-hidden="true" />
    </motion.button>;
}
