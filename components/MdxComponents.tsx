import type { ComponentProps, ReactNode } from "react";
import {
  AppWindow, ArrowRightLeft, BellRing, CalendarDays, Clock, Columns3,
  FileText, FolderTree, HardDrive, Image as ImageIcon, Keyboard,
  Languages, LayoutList, ListFilter, Lock, Search, ShieldCheck, Sparkles, Table, Tag, Terminal, Users,
} from "lucide-react";
import { Screenshot } from "./Screenshot";

export const mdxIcons = {
  AppWindow, ArrowRightLeft, BellRing, CalendarDays, Clock, Columns3, FileText, FolderTree,
  HardDrive, ImageIcon, Keyboard, Languages, LayoutList, ListFilter, Lock, Search, ShieldCheck, Sparkles, Table, Tag, Terminal, Users,
};

export function Icon({ name, size = 14 }: { name: keyof typeof mdxIcons; size?: number }) {
  const Component = mdxIcons[name];
  if (!Component) throw new Error(`Unknown MDX icon: ${name}`);
  return <Component size={size} aria-hidden="true" className="inline shrink-0" />;
}

export function Badge({ icon, children }: { icon: keyof typeof mdxIcons; children: ReactNode }) {
  return <div className="flex items-center gap-2 text-sm font-medium text-muted"><Icon name={icon} />{children}</div>;
}

export function BlogImage({ caption, ...props }: ComponentProps<typeof Screenshot> & { caption?: string }) {
  return (
    <figure className="my-6 overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
      <Screenshot {...props} />
      {caption && <figcaption className="border-t border-border/60 px-4 py-2.5 text-center text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}

export function Card({ accent = false, children }: { accent?: boolean; children?: ReactNode }) {
  return <div className={`rounded-2xl border p-5 sm:p-6 ${accent ? "border-accent/25 bg-accent/5" : "border-border bg-card/80"}`}>{children}</div>;
}

export function CardGrid({ columns = 2, children }: { columns?: number; children?: ReactNode }) {
  return <div className={`grid gap-4 ${columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>{children}</div>;
}

export function CardTitle({ children }: { children?: ReactNode }) {
  return <div className="flex items-center gap-2 text-sm font-semibold text-foreground">{children}</div>;
}

export function CodeList({ children }: { children?: ReactNode }) {
  return <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs sm:text-sm">{children}</div>;
}

export function KeyboardShortcuts({ title, items, or, note }: {
  title: string; items: { label: string; keys: string[] }[]; or: string; note: string;
}) {
  return (
    <Card>
      <CardTitle><Keyboard size={16} aria-hidden="true" className="text-accent" />{title}</CardTitle>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background-subtle/70 px-3.5 py-2.5 text-xs sm:text-sm">
            <span className="text-muted">{item.label}</span>
            <span className="flex shrink-0 items-center gap-1.5 font-mono text-xs" dir="ltr">
              {item.keys.map((key, index) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  {index > 0 && <span className="font-sans text-muted">{or}</span>}
                  <kbd className="rounded-md border border-border bg-background px-2 py-0.5 font-semibold text-foreground shadow-2xs">{key}</kbd>
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{note}</p>
    </Card>
  );
}

function Strong(props: ComponentProps<"strong">) {
  return <strong className="font-medium text-foreground" {...props} />;
}

export const sharedMdxComponents = {
  Strong,
  Em: (props: ComponentProps<"em">) => <em {...props} />,
  Badge,
  BlogImage,
  Icon,
  Screenshot,
  Card,
  CardGrid,
  CardTitle,
  CodeList,
  KeyboardShortcuts,
  PlatformNote: ({ children }: { children?: ReactNode }) => <p className="border-s-2 border-border ps-4 text-sm text-muted">{children}</p>,
  PostSection: (props: ComponentProps<"section">) => <section className="space-y-4" {...props} />,
  h2: (props: ComponentProps<"h2">) => <h2 className="text-2xl font-bold tracking-tight text-foreground" {...props} />,
  h3: (props: ComponentProps<"h3">) => <h3 className="text-xl font-bold text-foreground" {...props} />,
  strong: Strong,
  ul: (props: ComponentProps<"ul">) => <ul className="list-disc space-y-2 ps-6" {...props} />,
  ol: (props: ComponentProps<"ol">) => <ol className="list-decimal space-y-2 ps-6" {...props} />,
  // Commands and code read left to right in every language.
  pre: (props: ComponentProps<"pre">) => <pre dir="ltr" className="overflow-x-auto" {...props} />,
  a: (props: ComponentProps<"a">) => <a className="text-accent underline underline-offset-4 hover:text-foreground" {...props} />,
  code: (props: ComponentProps<"code">) => <code className="rounded-lg border border-border bg-background-subtle px-2.5 py-1 font-mono text-sm text-foreground" {...props} />,
  Key: (props: ComponentProps<"kbd">) => <kbd className="rounded-md border border-border bg-background px-2 py-0.5 font-semibold text-foreground shadow-2xs" {...props} />,
};
