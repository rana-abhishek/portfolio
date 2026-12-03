"use client";

import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[\d+\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[var(--rv-ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded border border-[var(--rv-rule)] bg-[var(--rv-surface-alt)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--rv-accent)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^\[\d+\]$/.test(part)) {
      return (
        <span
          key={idx}
          className="ml-0.5 inline-flex items-center rounded border border-[var(--rv-accent)]/30 bg-[var(--rv-accent-soft)] px-1 py-0.5 font-mono text-[11px] font-medium text-[var(--rv-accent)] align-baseline"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownText({
  content,
  streaming = false,
}: {
  content: string;
  streaming?: boolean;
}) {
  const lines = content.split("\n");

  return (
    <div className="space-y-2 text-sm leading-relaxed text-[var(--rv-muted)]">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        const isLast = i === lines.length - 1;
        const cursorClass = streaming && isLast ? "streaming-cursor" : "";

        if (!trimmed) {
          return <div key={i} className="h-1" />;
        }

        if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
          const isOrdered = /^\d+\.\s/.test(trimmed);
          const marker = isOrdered ? trimmed.match(/^\d+\./)?.[0] : "•";
          const body = isOrdered
            ? trimmed.replace(/^\d+\.\s/, "")
            : trimmed.slice(2);
          return (
            <div key={i} className={`flex gap-2.5 pl-1 ${cursorClass}`}>
              <span className="font-mono text-xs text-[var(--rv-accent)] pt-0.5 shrink-0">
                {marker}
              </span>
              <span>{renderInline(body)}</span>
            </div>
          );
        }

        return (
          <p key={i} className={cursorClass}>
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
}
