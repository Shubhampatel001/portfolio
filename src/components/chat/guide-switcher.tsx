"use client";

import { DEFAULT_PERSONA, PERSONAS } from "@/lib/personas";
import { PersonaAvatar } from "@/components/ui/persona-avatar";
import { cn } from "@/lib/utils";

/**
 * A compact radio group for choosing the guide. Used in the chat header and in the hero.
 * "No character" is a plain neutral assistant for visitors who would rather skip the personas.
 */
export function GuideSwitcher({ value, onChange, className }: { value: string; onChange: (id: string) => void; className?: string }) {
  const option = "flex min-h-11 items-center gap-2 rounded-full border px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]";
  return (
    <div role="radiogroup" aria-label="Choose a guide" className={cn("flex flex-wrap items-center gap-2", className)}>
      {PERSONAS.map((p) => {
        const on = p.id === value;
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(p.id)}
            title={`${p.name}: ${p.role}`}
            className={cn(
              option,
              on
                ? "border-[var(--color-text)] bg-[var(--color-surface-hover)] text-[var(--color-text)]"
                : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text)]"
            )}
          >
            <PersonaAvatar id={p.id} size={26} />
            <span className="text-left leading-tight">
              <span className="block font-medium">{p.name}</span>
              <span className="block text-[11px] text-[var(--color-text-faint)]">{p.role.replace("The ", "")}</span>
            </span>
          </button>
        );
      })}
      <button
        type="button"
        role="radio"
        aria-checked={value === DEFAULT_PERSONA}
        onClick={() => onChange(DEFAULT_PERSONA)}
        className={cn(
          option,
          value === DEFAULT_PERSONA
            ? "border-[var(--color-text)] bg-[var(--color-surface-hover)] text-[var(--color-text)]"
            : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text)]"
        )}
      >
        No character
      </button>
    </div>
  );
}
