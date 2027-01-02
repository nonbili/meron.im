"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import Link from "next/link";
import { FileText, Hash, Search, X } from "lucide-react";

export type DocsSearchStrings = {
  label: string;
  /** Contains {query}. */
  noResults: string;
  unavailable: string;
  close: string;
};

type SubResult = {
  title: string;
  url: string;
  /** HTML-escaped by Pagefind, with matches in <mark>. */
  excerpt: string;
  weighted_locations: { balanced_score: number }[];
};
type PageResult = { url: string; excerpt: string; meta: { title: string }; sub_results: SubResult[] };
type Pagefind = {
  search(query: string): Promise<{ results: { data(): Promise<PageResult> }[] }>;
};
type Item = { url: string; title: string; excerpt?: string; isPage: boolean };

const MAX_PAGES = 8;
const MAX_SECTIONS = 3;
const DEBOUNCE_MS = 120;

// An instance only searches the language <html> had when it was created.
const instances = new Map<string, Promise<Pagefind>>();

function loadPagefind(): Promise<Pagefind> {
  const { lang } = document.documentElement;
  let instance = instances.get(lang);
  if (!instance) {
    // Written by scripts/search-index.ts after the build, so the bundler must not resolve it.
    const url = "/pagefind/pagefind.js";
    instance = import(/* @vite-ignore */ url).then((pagefind) => pagefind.createInstance() as Pagefind);
    instance.catch(() => instances.delete(lang));
    instances.set(lang, instance);
  }
  return instance;
}

const score = (result: SubResult) =>
  result.weighted_locations.reduce((total, location) => total + location.balanced_score, 0);

async function searchDocs(query: string): Promise<Item[]> {
  const pagefind = await loadPagefind();
  const { results } = await pagefind.search(query);
  const pages = await Promise.all(results.slice(0, MAX_PAGES).map((result) => result.data()));
  return pages.flatMap((page) => {
    const sections = page.sub_results
      .filter((result) => result.url !== page.url)
      .sort((a, b) => score(b) - score(a))
      .slice(0, MAX_SECTIONS);
    const intro = page.sub_results.find((result) => result.url === page.url);
    return [
      { url: page.url, title: page.meta.title, excerpt: intro?.excerpt, isPage: true },
      ...sections.map(({ url, title, excerpt }) => ({ url, title, excerpt, isPage: false })),
    ];
  });
}

export function DocsSearchButton({ label, onClick, className = "" }: {
  label: string; onClick: () => void; className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-keyshortcuts="/ Control+K Meta+K"
      className={`flex w-full items-center gap-2 rounded-lg border border-border bg-background-subtle px-3 py-2 text-sm text-muted transition-colors hover:border-accent/50 hover:text-foreground ${className}`}
    >
      <Search size={15} aria-hidden="true" className="shrink-0" />
      <span className="min-w-0 flex-1 truncate text-start">{label}</span>
      <kbd aria-hidden="true" className="hidden rounded border border-border bg-background px-1.5 font-mono text-xs lg:inline">/</kbd>
    </button>
  );
}

/** The search dialog. Open it with `dialogRef.current.showModal()`, or with "/" or Ctrl/⌘ K. */
export function DocsSearchDialog({ dialogRef, strings }: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  strings: DocsSearchStrings;
}) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const term = query.trim();

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      const commandK = (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k";
      const target = event.target as HTMLElement | null;
      const typing = target?.isContentEditable || target?.closest?.("input, textarea, select");
      const slash = event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && !typing;
      if (!commandK && !slash) return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (dialog.open) {
        event.preventDefault();
        inputRef.current?.select();
        return;
      }
      // Leave other dialogs, such as the image preview, alone.
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      dialog.showModal();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dialogRef]);

  useEffect(() => {
    if (!term) {
      setItems([]);
      setStatus("idle");
      return;
    }
    let stale = false;
    const timer = setTimeout(async () => {
      try {
        const found = await searchDocs(term);
        if (stale) return;
        setItems(found);
        setActive(0);
        setStatus("done");
        listRef.current?.scrollTo(0, 0);
      } catch {
        if (stale) return;
        setItems([]);
        setStatus("error");
      }
    }, DEBOUNCE_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [term]);

  const close = () => dialogRef.current?.close();
  const option = (index: number) => listRef.current?.querySelectorAll<HTMLElement>('[role="option"]')[index];

  const handleInputKeyDown = (event: KeyboardEvent) => {
    // Enter and the arrows belong to the input method while it is composing.
    if (event.nativeEvent.isComposing || items.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = (active + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      setActive(next);
      option(next)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      option(active)?.click();
    }
  };

  const message =
    status === "error" ? strings.unavailable
    : status === "done" && items.length === 0 ? strings.noResults.replace("{query}", () => term)
    : "";

  return (
    <dialog
      ref={dialogRef}
      aria-label={strings.label}
      onClick={(event) => {
        // The content fills the dialog, so only the backdrop targets the dialog itself.
        if (event.target === event.currentTarget) close();
      }}
      className="mx-auto mt-[10dvh] w-[min(40rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-xl border border-border bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex max-h-[75dvh] flex-col">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search size={18} aria-hidden="true" className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            autoFocus
            type="text"
            role="combobox"
            enterKeyHint="go"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label={strings.label}
            aria-autocomplete="list"
            aria-expanded={items.length > 0}
            aria-controls={`${id}-results`}
            aria-activedescendant={items.length > 0 ? `${id}-${active}` : undefined}
            placeholder={strings.label}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
          />
          <button
            type="button"
            onClick={close}
            aria-label={strings.close}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-background-subtle hover:text-foreground"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <p role="status" className={message ? "break-words px-4 py-8 text-center text-sm text-muted" : "sr-only"}>
          {message}
        </p>

        <div
          ref={listRef}
          id={`${id}-results`}
          role="listbox"
          aria-label={strings.label}
          className={`min-h-0 overflow-y-auto overscroll-contain p-2 ${items.length === 0 ? "hidden" : ""}`}
        >
          {items.map((item, index) => {
            const Icon = item.isPage ? FileText : Hash;
            return (
              <Link
                key={item.url}
                id={`${id}-${index}`}
                href={item.url}
                role="option"
                aria-selected={index === active}
                tabIndex={-1}
                onClick={close}
                onMouseMove={() => setActive(index)}
                className={`flex gap-3 rounded-lg px-3 py-2 ${item.isPage ? "" : "ms-5"} ${index === active ? "bg-accent/10" : ""}`}
              >
                <Icon size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
                <span className="min-w-0">
                  <span className={`block text-sm ${item.isPage ? "font-semibold" : "font-medium"}`}>{item.title}</span>
                  {item.excerpt && (
                    <span
                      className="mt-0.5 line-clamp-2 text-sm text-muted [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-accent"
                      dangerouslySetInnerHTML={{ __html: item.excerpt }}
                    />
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
