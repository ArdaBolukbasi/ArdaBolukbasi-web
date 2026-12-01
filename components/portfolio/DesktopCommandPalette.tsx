import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Search, X, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export type DesktopCommand = {
    id: string;
    label: string;
    keywords: string;
    kind: string;
    Icon: LucideIcon;
    searchOnly?: boolean;
    run: () => void;
};

function normalize(value: string) {
    return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i");
}

export function DesktopCommandPalette({ commands }: { commands: DesktopCommand[] }) {
    const { language } = useLanguage();
    const tr = language === "tr";
    const label = tr ? "Komut paleti" : "Command palette";
    const prefix = useId();
    const dialog = useRef<HTMLDialogElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState("");
    const [index, setIndex] = useState(0);
    const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
    const results = commands.filter((command) => terms.length
        ? terms.every((term) => normalize(`${command.label} ${command.keywords}`).includes(term))
        : !command.searchOnly);
    const selected = Math.min(index, results.length - 1);

    const open = useCallback(() => {
        const element = dialog.current;
        if (!element || element.open || document.querySelector("dialog[open]")) return;
        setQuery("");
        setIndex(0);
        element.showModal();
        input.current?.focus();
    }, []);

    useEffect(() => {
        function shortcut(event: globalThis.KeyboardEvent) {
            if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== "k") return;
            if (dialog.current?.open) {
                event.preventDefault();
                input.current?.focus();
            } else if (!document.querySelector("dialog[open]")) {
                event.preventDefault();
                open();
            }
        }
        window.addEventListener("keydown", shortcut);
        return () => window.removeEventListener("keydown", shortcut);
    }, [open]);

    function execute(command: DesktopCommand) {
        dialog.current?.close();
        command.run();
    }

    function onInputKey(event: KeyboardEvent<HTMLInputElement>) {
        if (event.nativeEvent.isComposing || !results.length) return;
        if (event.key === "Enter") {
            event.preventDefault();
            execute(results[selected]);
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const direction = event.key === "ArrowDown" ? 1 : -1;
            const next = (selected + direction + results.length) % results.length;
            setIndex(next);
            document.getElementById(`${prefix}-result-${next}`)?.scrollIntoView({ block: "nearest" });
        }
    }

    return <>
        <button type="button" className="desk-dock-action" aria-label={label} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" onClick={open}>
            <Search size={17} aria-hidden="true" /> <span>{tr ? "Bul" : "Find"}</span><kbd>Ctrl / ⌘ K</kbd>
        </button>
        <dialog ref={dialog} className="desk-command" aria-label={label} onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current?.close();
        }}>
            <div className="desk-command-body">
                <div className="desk-command-search">
                    <Search size={20} aria-hidden="true" />
                    <input ref={input} role="combobox" aria-label={tr ? "Masaüstünde ara" : "Search the desktop"}
                        aria-expanded="true" aria-autocomplete="list" aria-controls={`${prefix}-results`}
                        aria-activedescendant={selected >= 0 ? `${prefix}-result-${selected}` : undefined}
                        spellCheck={false} autoComplete="off" placeholder={tr ? "Proje veya pencere ara…" : "Find a project or window…"}
                        value={query} onChange={(event) => { setQuery(event.target.value); setIndex(0); }} onKeyDown={onInputKey} />
                    <button type="button" aria-label={tr ? "Komut paletini kapat" : "Close command palette"} onClick={() => dialog.current?.close()}><X size={19} aria-hidden="true" /></button>
                </div>
                <ul id={`${prefix}-results`} className="desk-command-results" role="listbox" aria-label={tr ? "Arama sonuçları" : "Search results"}>
                    {results.map((command, row) => <li key={command.id} role="presentation">
                        <button id={`${prefix}-result-${row}`} type="button" role="option" tabIndex={-1} aria-selected={selected === row}
                            onClick={() => execute(command)}>
                            <command.Icon size={18} aria-hidden="true" /><span>{command.label}</span><small>{command.kind}</small>
                        </button>
                    </li>)}
                </ul>
                {!results.length && <p className="desk-command-empty" role="status">{tr ? "Sonuç bulunamadı." : "No results found."}</p>}
                <div className="desk-command-hint" aria-hidden="true"><span><kbd>↑</kbd> <kbd>↓</kbd> {tr ? "Gezin" : "Navigate"}</span><span><kbd>Enter</kbd> {tr ? "Aç" : "Open"}</span><span><kbd>Esc</kbd> {tr ? "Kapat" : "Close"}</span></div>
            </div>
        </dialog>
    </>;
}
