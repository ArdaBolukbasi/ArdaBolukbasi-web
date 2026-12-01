import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { useMotionTemplate, useMotionValue } from "framer-motion";

type Point = { x: number; y: number };

export function useWindowDrag<T extends HTMLElement>(initial: Point = { x: 0, y: 0 }, withinParent = false) {
    const target = useRef<T>(null);
    const pointer = useRef<(Point & { id: number }) | null>(null);
    const x = useMotionValue(initial.x);
    const y = useMotionValue(initial.y);
    const translate = useMotionTemplate`${x}px ${y}px`;

    function moveBy(dx: number, dy: number) {
        const bounds = target.current?.getBoundingClientRect();
        if (!bounds) return;
        const viewport = document.documentElement;
        const parent = withinParent ? target.current?.parentElement?.getBoundingClientRect() : undefined;
        const horizontalMargin = Math.min(88, bounds.width);
        const minX = (parent?.left ?? 0) + horizontalMargin - bounds.right;
        const maxX = (parent?.right ?? viewport.clientWidth) - horizontalMargin - bounds.left;
        const minY = (parent?.top ?? 0) + 5 - bounds.top;
        const maxY = (parent?.bottom ?? viewport.clientHeight) - Math.min(52, bounds.height) - bounds.top;
        x.set(x.get() + Math.max(minX, Math.min(dx, maxX)));
        y.set(y.get() + Math.max(minY, Math.min(dy, maxY)));
    }

    function reset() {
        pointer.current = null;
        x.set(0);
        y.set(0);
    }

    function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
        if (event.button !== 0 || pointer.current) return;
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
        const previous = pointer.current;
        if (previous?.id !== event.pointerId) return;
        moveBy(event.clientX - previous.x, event.clientY - previous.y);
        pointer.current = { id: previous.id, x: event.clientX, y: event.clientY };
    }

    function onLostPointerCapture(event: PointerEvent<HTMLButtonElement>) {
        if (pointer.current?.id === event.pointerId) pointer.current = null;
    }

    function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        const steps: Record<string, [number, number]> = {
            ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20],
        };
        if (event.key === "Home") {
            event.preventDefault();
            reset();
        } else if (steps[event.key]) {
            event.preventDefault();
            moveBy(...steps[event.key]);
        }
    }

    return { target, translate, x, y, reset, handle: { onPointerDown, onPointerMove, onLostPointerCapture, onKeyDown } };
}
