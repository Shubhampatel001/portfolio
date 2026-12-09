"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ChatErrorKind = "rate" | "network" | "server" | "empty";

export type UiMessage = {
  id: number;
  /** "note" is a divider line in the UI (for example "Now chatting with Naruto"); it is never sent to the server. */
  role: "user" | "assistant" | "note";
  content: string;
  /** The guide that wrote an assistant message. */
  persona?: string;
  error?: ChatErrorKind;
  /** The visitor stopped generation; whatever streamed so far is kept. */
  stopped?: boolean;
  /** The connection dropped mid-answer; whatever streamed so far is kept. */
  interrupted?: boolean;
};

export const MAX_INPUT = 500;

/**
 * Streams answers from /api/chat. Failures become typed states on the assistant message so the UI can
 * explain them and offer a retry. A ref mirrors the latest messages so concurrent events never read stale state.
 */
export function useChat(persona = "pixel") {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const all = useRef<UiMessage[]>([]);
  const busyRef = useRef(false);
  const abort = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  const personaRef = useRef(persona);

  useEffect(() => {
    personaRef.current = persona;
  }, [persona]);
  useEffect(() => () => abort.current?.abort(), []);

  const commit = useCallback((next: UiMessage[]) => {
    all.current = next;
    setMessages(next);
  }, []);

  /** Streams a reply to the last user message in `base`. */
  const run = useCallback(
    async (base: UiMessage[]) => {
      const replyId = nextId.current++;
      const who = personaRef.current;
      commit([...base, { id: replyId, role: "assistant", content: "", persona: who }]);
      busyRef.current = true;
      setBusy(true);

      // Only real turns go back to the server (no notes, errors or empty bubbles).
      const history = base
        .filter((m) => m.role !== "note" && !m.error && m.content.trim())
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

      const patch = (fn: (m: UiMessage) => UiMessage) => commit(all.current.map((m) => (m.id === replyId ? fn(m) : m)));
      const ctrl = new AbortController();
      abort.current = ctrl;
      let acc = "";
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: history, persona: who }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) {
          patch((m) => ({ ...m, content: "", error: res.status === 429 ? "rate" : "server" }));
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          const snapshot = acc;
          patch((m) => ({ ...m, content: snapshot }));
        }
        if (!acc.trim()) patch((m) => ({ ...m, content: "", error: "empty" }));
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          patch((m) => ({ ...m, content: acc, stopped: true }));
        } else if (acc.trim()) {
          patch((m) => ({ ...m, content: acc, interrupted: true }));
        } else {
          patch((m) => ({ ...m, content: "", error: "network" }));
        }
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [commit]
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim().slice(0, MAX_INPUT);
      if (!text || busyRef.current) return;
      void run([...all.current, { id: nextId.current++, role: "user", content: text }]);
    },
    [run]
  );

  /** Re-asks the last question, replacing whatever came after it. */
  const retry = useCallback(() => {
    if (busyRef.current) return;
    const cur = all.current;
    let i = cur.length - 1;
    while (i >= 0 && cur[i].role !== "user") i--;
    if (i < 0) return;
    void run(cur.slice(0, i + 1));
  }, [run]);

  const stop = useCallback(() => abort.current?.abort(), []);

  const note = useCallback(
    (text: string) => commit([...all.current, { id: nextId.current++, role: "note", content: text }]),
    [commit]
  );

  const clear = useCallback(() => {
    abort.current?.abort();
    busyRef.current = false;
    commit([]);
    setBusy(false);
  }, [commit]);

  return { messages, busy, send, stop, retry, clear, note };
}
