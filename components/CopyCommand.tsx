"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyCommand({ command, copyLabel, copiedLabel }: {
  command: string; copyLabel: string; copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
    } catch {
      // Without clipboard access, the command can still be selected by hand.
    }
  }

  const Icon = copied ? Check : Copy;
  return (
    // Commands read left to right in every language.
    <div dir="ltr" className="flex items-start rounded-lg border border-border bg-background-subtle">
      <pre className="min-w-0 flex-1 overflow-x-auto px-3.5 py-2.5 font-mono text-[13px] text-foreground">
        <code>{command}</code>
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={copyLabel}
        title={copyLabel}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-muted transition-colors hover:text-foreground"
      >
        <Icon size={16} aria-hidden="true" className={copied ? "text-accent" : undefined} />
      </button>
      <span role="status" className="sr-only">{copied ? copiedLabel : ""}</span>
    </div>
  );
}
