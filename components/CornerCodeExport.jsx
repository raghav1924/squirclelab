"use client";

import React, { useState } from "react";
import { Check, Copy, Code2 } from "lucide-react";
import { soundEngine } from "@/lib/renderjoy/sound-engine";

export function CornerCodeExport({ bundle }) {
  const [tab, setTab] = useState("css");
  const [copied, setCopied] = useState(false);

  const code =
    tab === "css"
      ? bundle.css
      : tab === "react"
        ? bundle.react
        : tab === "tailwind"
          ? bundle.tailwind
          : bundle.svgPath;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      soundEngine.play("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="glass-panel rounded-[24px] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          <h3 className="text-sm font-semibold tracking-tight">
            Progressive CSS &amp; SVG Fallback Export
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            {[
              { id: "css", label: "CSS @supports" },
              { id: "react", label: "React" },
              { id: "tailwind", label: "Tailwind v4" },
              { id: "svg", label: "SVG Path" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.play("click");
                  setTab(item.id);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  tab === item.id
                    ? "bg-[#18181B] text-white dark:bg-orange-500 dark:text-zinc-950"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-medium transition hover:bg-[var(--surface-muted)]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="apple-mono mt-4 max-h-64 overflow-auto rounded-2xl border border-[var(--border)] bg-[#18181B] p-4 text-xs leading-relaxed text-zinc-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}
