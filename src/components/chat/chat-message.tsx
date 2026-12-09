"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { PersonaAvatar } from "@/components/ui/persona-avatar";
import { RichText } from "@/components/ui/rich-text";
import { profile } from "@/data/resume";
import type { ChatErrorKind, UiMessage } from "@/lib/use-chat";
import { cn } from "@/lib/utils";

const ERRORS: Record<ChatErrorKind, string> = {
  rate: "You've asked a lot of questions in a short time, so I need a short break. Please try again in a few minutes, or email Shubham directly.",
  network: "I couldn't reach the server. Check your connection and try again.",
  server: "Something went wrong on my side. Please try again.",
  empty: "I couldn't put an answer together. Try rephrasing the question.",
};

const action =
  "inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]";

export function ChatMessage({ m, last, busy, onRetry }: { m: UiMessage; last: boolean; busy: boolean; onRetry: () => void }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (m.role === "note") {
    return (
      <p role="separator" className="py-1 text-center text-[11px] text-[var(--color-text-faint)]">
        {m.content}
      </p>
    );
  }

  if (m.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-[var(--color-text)] px-3.5 py-2 text-sm leading-relaxed text-[var(--color-bg)]">
          {m.content}
        </p>
      </div>
    );
  }

  const streaming = busy && last;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  return (
    <div className="flex gap-2.5">
      <div className="mt-0.5 shrink-0">
        <PersonaAvatar id={m.persona} size={26} />
      </div>
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "rounded-2xl rounded-tl-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--color-text)]",
            m.error && "text-[var(--color-text-muted)]"
          )}
        >
          {m.error ? (
            <>
              <p>{ERRORS[m.error]}</p>
              {m.error === "rate" && (
                <a href={`mailto:${profile.email}`} className="mt-1.5 inline-block font-medium text-[var(--color-accent)] underline underline-offset-2">
                  {profile.email}
                </a>
              )}
            </>
          ) : !m.content ? (
            <span role="status" aria-label="Writing an answer" className="flex gap-1 py-1.5 motion-safe:[&>span]:animate-pulse">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-1.5 w-1.5 rounded-full bg-[var(--color-text-faint)]" style={{ animationDelay: `${d * 150}ms` }} />
              ))}
            </span>
          ) : (
            <RichText text={m.content} />
          )}
          {m.stopped && <p className="mt-2 text-xs text-[var(--color-text-faint)]">Stopped.</p>}
          {m.interrupted && <p className="mt-2 text-xs text-[var(--color-text-faint)]">The connection dropped before I finished.</p>}
        </div>

        {!streaming && (
          <div className="mt-1 flex items-center gap-0.5">
            {m.content && !m.error && (
              <button type="button" onClick={copy} className={action} aria-label="Copy answer">
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
            {last && (m.error || m.stopped || m.interrupted) && (
              <button type="button" onClick={onRetry} className={action} aria-label="Try this question again">
                <RotateCcw size={13} /> Try again
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
