import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { GripHorizontal, Maximize2, Minus, X, type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useWindowDrag } from "./useWindowDrag";

type Size = { width: number; height: number };
type ResizeStart = Size & { x: number; y: number; maxWidth: number; maxHeight: number };
const steps: Record<string, [number, number]> = {
    ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24],
};

export function DesktopWindow({ title, Icon, path, reader, contentKey, layer, cascade, minimized, focused, activate, minimize, close, children }: {
    title: string;
    Icon: LucideIcon;
    path: string;
    reader?: boolean;
    contentKey?: string;
    layer: number;
    cascade: number;
    minimized: boolean;
    focused: boolean;
    activate: () => void;
    minimize: () => void;
    close: () => void;
    children: ReactNode;
}) {
    const { language } = useLanguage();
    const tr = language === "tr";
    const { target, translate, x, y, reset, handle } = useWindowDrag<HTMLElement>(
        { x: cascade * 32, y: cascade * 24 }, true,
    );
    const [custom, setCustom] = useState<Size | null>(null);
    const [measured, setMeasured] = useState<Size | null>(null);
    const [maximized, setMaximized] = useState(false);
    const normal = useRef<{ size: Size | null; x: number; y: number } | null>(null);
    const pointer = useRef<(ResizeStart & { id: number; clientX: number; clientY: number }) | null>(null);

    useEffect(() => {
        const element = target.current;
        if (!element) return;
        const observer = new ResizeObserver(() => {
            if (element.offsetWidth && element.offsetHeight) setMeasured({ width: element.offsetWidth, height: element.offsetHeight });
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [target]);

    function resizeStart(): ResizeStart | undefined {
        const element = target.current;
        const boundary = element?.parentElement?.getBoundingClientRect();
        if (!element || !boundary) return;
        const bounds = element.getBoundingClientRect();
        return { width: element.offsetWidth, height: element.offsetHeight, x: x.get(), y: y.get(),
            maxWidth: Math.max(element.offsetWidth, Math.floor(boundary.right - bounds.left - 8)),
            maxHeight: Math.max(element.offsetHeight, Math.floor(boundary.bottom - bounds.top - 8)) };
    }

    function resize(start: ResizeStart, dx: number, dy: number) {
        const width = Math.max(Math.min(340, start.width), Math.min(start.width + dx, start.maxWidth));
        const height = Math.max(Math.min(225, start.height), Math.min(start.height + dy, start.maxHeight));
        x.set(start.x + (width - start.width) / 2);
        y.set(start.y + (height - start.height) / 2);
        setMaximized(false);
        setCustom({ width, height });
    }

    function grab(event: PointerEvent<HTMLButtonElement>) {
        if (event.button !== 0 || pointer.current) return;
        const start = resizeStart();
        if (!start) return;
        pointer.current = { ...start, id: event.pointerId, clientX: event.clientX, clientY: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function restoreSize() {
        setCustom(null);
        setMaximized(false);
        reset();
    }

    function toggleMaximize() {
        if (maximized && normal.current) {
            setCustom(normal.current.size);
            x.set(normal.current.x);
            y.set(normal.current.y);
            setMaximized(false);
        } else {
            normal.current = { size: custom, x: x.get(), y: y.get() };
            setCustom(null);
            reset();
            setMaximized(true);
        }
    }

    return <motion.section ref={target} className="desk-window desk-workbench-window" aria-label={title} hidden={minimized}
        style={{ translate, zIndex: layer + 1, width: custom?.width, height: custom?.height }}
        data-reader={reader} data-focused={focused} data-maximized={maximized}
        onPointerDown={activate} onFocusCapture={activate}
        onKeyDown={(event) => { if (event.key === "Escape" && !event.defaultPrevented) close(); }}>
        <header className="desk-window-title">
            <button type="button" className="desk-window-grip" {...handle} aria-label={tr ? `${title} penceresini taşı` : `Move ${title} window`} title={tr ? "Sürükle veya yön tuşlarını kullan" : "Drag or use the arrow keys"}>
                <Icon size={17} aria-hidden="true" /><strong>{title}</strong><small>{path}</small><GripHorizontal className="desk-grip-mark" size={17} aria-hidden="true" />
            </button>
            <div>
                <button type="button" aria-label={tr ? "Simge durumuna küçült" : "Minimize window"} onClick={minimize}><Minus size={17} aria-hidden="true" /></button>
                <button type="button" aria-pressed={maximized} aria-label={maximized ? (tr ? "Önceki boyuta dön" : "Restore window size") : (tr ? "Pencereyi büyüt" : "Maximize window")}
                    onClick={toggleMaximize}><Maximize2 size={15} aria-hidden="true" /></button>
                <button type="button" aria-label={tr ? "Pencereyi kapat" : "Close window"} onClick={close}><X size={18} aria-hidden="true" /></button>
            </div>
        </header>
        <div className="desk-window-content" key={contentKey}>{children}</div>
        <footer className="desk-window-footer">
            {measured && <span>{measured.width} × {measured.height}</span>}
            <button className="desk-window-resize" type="button" aria-label={tr ? "Pencereyi boyutlandır" : "Resize window"}
                title={tr ? "Sürükle veya yön tuşlarını kullan. Home ile sıfırla." : "Drag or use the arrow keys. Press Home to reset."}
                onPointerDown={grab} onPointerMove={(event) => {
                    const start = pointer.current;
                    if (start?.id === event.pointerId) resize(start, event.clientX - start.clientX, event.clientY - start.clientY);
                }} onLostPointerCapture={(event) => { if (pointer.current?.id === event.pointerId) pointer.current = null; }}
                onKeyDown={(event) => {
                    const step = steps[event.key];
                    if (event.key === "Home") {
                        event.preventDefault();
                        restoreSize();
                    } else if (step) {
                        event.preventDefault();
                        const start = resizeStart();
                        if (start) resize(start, ...step);
                    }
                }}><span aria-hidden="true" /></button>
        </footer>
    </motion.section>;
}
