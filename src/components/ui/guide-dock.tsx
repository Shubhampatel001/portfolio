"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PersonaAvatar } from "./persona-avatar";
import { ChatPanel } from "@/components/chat/chat-panel";
import { NEUTRAL, getPersonaById } from "@/lib/personas";
import { setPersona, usePersona } from "@/lib/persona-store";
import { useChat } from "@/lib/use-chat";

/**
 * The guide is a small launcher until it is needed. Opening it shows a real conversation panel
 * (see components/chat). Opening is always the visitor's choice: no popups, no unprompted messages.
 *
 * Other parts of the page can open it with `window.dispatchEvent(new CustomEvent("guide-open", { detail: { question } }))`.
 */
export function GuideDock() {
  const personaId = usePersona();
  const persona = getPersonaById(personaId);
  const name = persona?.name ?? NEUTRAL.name;
  const chat = useChat(personaId);
  const { send, note, messages } = chat;

  const [open, setOpen] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const close = useCallback(() => setOpen(false), []);

  // Return focus to the launcher when the panel closes (keyboard users should not lose their place).
  useEffect(() => {
    if (wasOpen.current && !open) launcher.current?.focus();
    wasOpen.current = open;
  }, [open]);

  // "/" opens the panel from anywhere outside a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const typing = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Opened from elsewhere on the page (the hero, the brief), optionally with a first question.
  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<{ question?: string }>).detail?.question;
      if (q) send(q);
    };
    window.addEventListener("guide-open", onOpen);
    return () => window.removeEventListener("guide-open", onOpen);
  }, [send]);

  // Switching guide keeps the conversation: later answers come from the new guide and a divider marks the change.
  const switchGuide = (id: string) => {
    if (id === personaId) return;
    setPersona(id);
    if (messages.length) note(`Now chatting with ${getPersonaById(id)?.name ?? NEUTRAL.name}`);
  };

  return (
    <>
      {open ? (
        <>
          <div aria-hidden onClick={close} className="fixed inset-0 z-[69] bg-black/30 sm:hidden" />
          <ChatPanel personaId={personaId} chat={chat} onClose={close} onSwitch={switchGuide} />
        </>
      ) : (
        <button
          ref={launcher}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Ask ${name} about Shubham. AI guide.`}
          title={`Ask ${name} about Shubham (press /)`}
          className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] z-[70] flex items-center gap-2.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.5)] transition-colors hover:border-[var(--color-border-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] sm:bottom-5 sm:left-5 sm:pr-4"
        >
          <PersonaAvatar id={personaId} size={44} />
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-sm font-medium text-[var(--color-text)]">Ask about Shubham</span>
            <span className="block text-[11px] text-[var(--color-text-muted)]">AI guide · {name}</span>
          </span>
        </button>
      )}
    </>
  );
}
