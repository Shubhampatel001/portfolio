"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_GUIDE, DEFAULT_PERSONA, PERSONA_IDS } from "./personas";

// State lives on <html data-persona> (the chosen guide). An inline script in layout.tsx sets it before
// first paint, so there is no flash. "pixel" (no character) is represented by the attribute being absent.

const root = () => document.documentElement;

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(root(), { attributes: true, attributeFilter: ["data-persona"] });
  return () => obs.disconnect();
}

export function usePersona(): string {
  return useSyncExternalStore(subscribe, () => root().dataset.persona ?? DEFAULT_PERSONA, () => DEFAULT_PERSONA);
}

/** The committed guide: what was saved, or the first-visit default if nothing was chosen yet. */
export function savedPersona(): string {
  try {
    return localStorage.getItem("persona") ?? DEFAULT_GUIDE;
  } catch {
    return DEFAULT_GUIDE;
  }
}

export function setPersona(id: string) {
  if (id === DEFAULT_PERSONA || !PERSONA_IDS.includes(id)) delete root().dataset.persona;
  else root().dataset.persona = id;
  try {
    localStorage.setItem("persona", id);
  } catch {}
}
