"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronDown, FileText, Square, Trash2, X, Zap } from "lucide-react";
import { PersonaAvatar } from "@/components/ui/persona-avatar";
import { profile } from "@/data/resume";
import { followUps } from "@/lib/follow-ups";
import { NEUTRAL, PERSONAS, getPersonaById } from "@/lib/personas";
import { MAX_INPUT, type useChat } from "@/lib/use-chat";
import { cn } from "@/lib/utils";
import { ChatMessage } from "./chat-message";
import { GuideSwitcher } from "./guide-switcher";

type Chat = ReturnType<typeof useChat>;

const iconButton =
  "grid h-10 w-10 shrink-0 place-items-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]";
const chip =
  "min-h-11 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-left text-[13px] text-[var(--color-text)] transition-colors hover:border-[var(--color-border-hover)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]";

const fire = (id: string) => window.dispatchEvent(new CustomEvent("guide-power", { detail: { id } }));

export function ChatPanel({
  personaId,
  chat,
  onClose,
  onSwitch,
}: {
  personaId: string;
  chat: Chat;
  onClose: () => void;
  onSwitch: (id: string) => void;
}) {
  const persona = getPersonaById(personaId);
  const name = persona?.name ?? NEUTRAL.name;
  const role = persona?.role ?? NEUTRAL.role;
  const suggestions = (persona ?? PERSONAS[0]).suggestions;
  const { messages, busy } = chat;

  const [input, setInput] = useState("");
  const [switching, setSwitching] = useState(false);
  const [away, setAway] = useState(false);
  const root = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const stick = useRef(true);

  // On phones the on-screen keyboard covers the bottom of the layout viewport (iOS), so lift the panel by
  // the covered amount and cap its height to what is visible. On desktop both values are zero.
  useEffect(() => {
    const vv = window.visualViewport;
    const el = root.current;
    if (!vv || !el) return;
    const apply = () => {
      el.style.setProperty("--kb", `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`);
      el.style.setProperty("--vvh", `${vv.height}px`);
    };
    apply();
    vv.addEventListener("resize", apply);
    vv.addEventListener("scroll", apply);
    return () => {
      vv.removeEventListener("resize", apply);
      vv.removeEventListener("scroll", apply);
    };
  }, []);

  // Focus the question box on devices with a real pointer. On touch it would pop the keyboard over the welcome screen.
  useEffect(() => {
    if (window.matchMedia("(hover: hover)").matches) field.current?.focus({ preventScroll: true });
  }, []);

  // Follow new text only while the visitor is at the bottom; scrolling up to re-read pauses it.
  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = messages.length ? el.scrollHeight : 0;
  }, [messages]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 72;
    stick.current = near;
    setAway(!near);
  };
  const jump = () => {
    const el = scroller.current;
    if (!el) return;
    stick.current = true;
    setAway(false);
    el.scrollTop = el.scrollHeight;
  };

  const suggestionsNow = useMemo(() => {
    if (busy || !messages.length) return [];
    const lastAnswer = messages[messages.length - 1];
    if (lastAnswer.role !== "assistant" || lastAnswer.error || lastAnswer.stopped || lastAnswer.interrupted || !lastAnswer.content) return [];
    const asked = messages.filter((m) => m.role === "user").map((m) => m.content);
    return followUps(asked[asked.length - 1] ?? "", lastAnswer.content, asked);
  }, [busy, messages]);

  const submit = (text: string) => {
    if (!text.trim() || busy) return;
    stick.current = true;
    setAway(false);
    chat.send(text);
    setInput("");
    if (field.current) field.current.style.height = "auto";
  };

  const runPower = (id: string) => {
    onClose();
    fire(id);
  };

  const empty = messages.length === 0;
  const lastIndex = messages.length - 1;

  return (
    <section
      ref={root}
      role="dialog"
      aria-label={`Chat with ${name}, an AI guide to Shubham's portfolio`}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className={cn(
        "panel-in fixed inset-x-0 bottom-[var(--kb,0px)] z-[70] flex h-[min(86dvh,calc(var(--vvh,100dvh)-0.5rem))] flex-col overflow-hidden rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.5)]",
        "sm:inset-x-auto sm:bottom-5 sm:left-5 sm:h-[min(640px,calc(100dvh-2.5rem))] sm:w-[400px] sm:rounded-2xl"
      )}
    >
      <header className="border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2.5 px-4 py-3">
          <PersonaAvatar id={personaId} size={38} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="truncate text-xs text-[var(--color-text-muted)]">{role} · AI assistant</p>
          </div>
          <button
            type="button"
            onClick={() => setSwitching((v) => !v)}
            aria-expanded={switching}
            aria-controls="guide-switcher"
            className="inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-xs text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
          >
            Switch guide <ChevronDown size={14} className={cn("transition-transform", switching && "rotate-180")} />
          </button>
          {!empty && (
            <button type="button" onClick={() => chat.clear()} aria-label="Clear conversation" title="Clear conversation" className={iconButton}>
              <Trash2 size={16} />
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close chat" title="Close" className={iconButton}>
            <X size={18} />
          </button>
        </div>
        {switching && (
          <div id="guide-switcher" className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
            <GuideSwitcher
              value={personaId}
              onChange={(id) => {
                onSwitch(id);
                setSwitching(false);
              }}
            />
          </div>
        )}
      </header>

      <div className="relative min-h-0 flex-1">
        <div ref={scroller} onScroll={onScroll} role="log" aria-label="Conversation" aria-busy={busy} className="h-full overflow-y-auto overscroll-contain px-4 py-4">
          {empty ? (
            <div className="space-y-5">
              <div>
                <p className="text-[15px] font-medium leading-snug">{persona?.welcome ?? "I'm an AI assistant for Shubham's portfolio. Ask me anything about his work."}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-text-muted)]">
                  Ask about his engineering journey, skills, projects, work experience, learning interests and goals. I only use the information on this site, and I&apos;ll say so when I don&apos;t know.
                </p>
              </div>

              <ul className="space-y-2" aria-label="Suggested questions">
                {suggestions.map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      onClick={() => submit(q)}
                      className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-left text-[13.5px] transition-colors hover:border-[var(--color-border-hover)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                    >
                      <span>{q}</span>
                      <ArrowUpRight size={15} className="shrink-0 text-[var(--color-text-faint)] transition-colors group-hover:text-[var(--color-accent)]" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="rounded-xl border border-[var(--color-border)] p-3.5">
                <p className="text-sm font-medium">Short on time?</p>
                <p className="mt-0.5 text-[13px] text-[var(--color-text-muted)]">A one-screen summary for recruiters, no chatting needed.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => runPower("brief")} className={cn(chip, "inline-flex items-center gap-1.5 bg-[var(--color-text)] text-[var(--color-bg)] hover:opacity-90")}>
                    <Zap size={13} /> 60-second brief
                  </button>
                  <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className={cn(chip, "inline-flex items-center gap-1.5")}>
                    <FileText size={13} /> Resume
                  </a>
                  {persona && (
                    <button type="button" onClick={() => runPower(persona.power.id)} className={chip} title={persona.power.blurb}>
                      {persona.power.label}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((m, i) => (
                <ChatMessage key={m.id} m={m} last={i === lastIndex} busy={busy} onRetry={chat.retry} />
              ))}
              {suggestionsNow.length > 0 && (
                <div className="flex flex-wrap gap-2 pl-9" aria-label="Follow-up questions">
                  {suggestionsNow.map((q) => (
                    <button key={q} type="button" onClick={() => submit(q)} className={chip}>
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {away && !empty && (
          <button
            type="button"
            onClick={jump}
            className="absolute bottom-3 left-1/2 inline-flex min-h-9 -translate-x-1/2 items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs shadow-md focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
          >
            <ArrowDown size={13} /> {busy ? "New answer" : "Latest"}
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
        className="border-t border-[var(--color-border)] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-end gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 focus-within:border-[var(--color-text)]">
          <textarea
            ref={field}
            value={input}
            rows={1}
            maxLength={MAX_INPUT}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
            }}
            onKeyDown={(e) => {
              // Enter sends; Shift+Enter adds a line. Never send mid-composition (IME).
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit(input);
              }
            }}
            placeholder={`Ask ${name} about Shubham`}
            aria-label="Your question"
            enterKeyHint="send"
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2.5 py-2 text-base leading-snug outline-none placeholder:text-[var(--color-text-faint)] sm:text-sm"
          />
          {busy ? (
            <button
              type="button"
              onClick={chat.stop}
              aria-label="Stop generating"
              title="Stop generating"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--color-text)] text-[var(--color-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <Square size={13} fill="currentColor" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send question"
              title="Send"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--color-text)] text-[var(--color-bg)] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] disabled:opacity-30"
            >
              <ArrowUp size={16} />
            </button>
          )}
        </div>
        <p className="mt-2 px-1 text-[11px] leading-snug text-[var(--color-text-faint)]">
          AI assistant for {profile.name}&apos;s portfolio, not {profile.name.split(" ")[0]} himself.{" "}
          {input.length > MAX_INPUT * 0.8 ? `${input.length}/${MAX_INPUT}` : "Enter to send, Shift+Enter for a new line."}
        </p>
      </form>
    </section>
  );
}
