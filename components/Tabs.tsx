"use client";

import type { KeyboardEvent, ReactNode } from "react";

// The active tab is marked with shadows, as globals.css sets every border color.
const variants = {
  pill: {
    list: "flex rounded-full border border-border bg-background-subtle p-1",
    tab: "rounded-full px-2 py-2 text-[13px] font-medium sm:px-5 sm:text-[15px]",
    active: "bg-background text-foreground shadow-sm ring-1 ring-border dark:bg-border",
  },
  underline: {
    list: "flex gap-6 border-b border-border sm:gap-8",
    tab: "pb-3 pt-1 text-[15px] font-medium",
    active: "text-foreground shadow-[inset_0_-2px_0_var(--accent)]",
  },
};

export function Tabs({ items, selected, onSelect, label, variant }: {
  items: { id: string; name: string }[];
  selected: string;
  onSelect: (id: string) => void;
  label: string;
  variant: keyof typeof variants;
}) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const index = items.findIndex((item) => item.id === selected);
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      next = (index + (event.key === forward ? 1 : -1) + items.length) % items.length;
    } else return;
    event.preventDefault();
    onSelect(items[next].id);
    event.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")[next].focus();
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={`max-w-full overflow-x-auto [scrollbar-width:none] ${variants[variant].list}`}>
      {items.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`tab-${id}`}
          aria-selected={id === selected}
          aria-controls={`panel-${id}`}
          tabIndex={id === selected ? 0 : -1}
          onClick={() => onSelect(id)}
          className={`shrink-0 whitespace-nowrap transition-colors ${variants[variant].tab} ${
            id === selected ? variants[variant].active : "text-muted hover:text-foreground"
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function Panel({ id, active, className, children }: { id: string; active: boolean; className: string; children: ReactNode }) {
  return (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={!active} className={className}>
      {children}
    </div>
  );
}
