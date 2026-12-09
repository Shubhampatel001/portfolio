"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, MessageCircle, Zap } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/brand-icons";
import { PersonaAvatar } from "@/components/ui/persona-avatar";
import { GuideSwitcher } from "@/components/chat/guide-switcher";
import { getPersonaById } from "@/lib/personas";
import { setPersona, usePersona } from "@/lib/persona-store";
import { profile } from "@/data/resume";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const personaId = usePersona();
  const persona = getPersonaById(personaId);
  const [first, last] = profile.name.split(" ");

  return (
    <section id="hero" className="px-6 pt-32 pb-24 sm:pt-40">
      <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="font-display text-[19vw] font-black leading-[0.86] tracking-tight text-[var(--color-text)] sm:text-8xl lg:text-[8.5rem]"
          >
            {first}
            <br />
            {last}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-8 max-w-[34rem] text-lg leading-relaxed text-[var(--color-text)]"
          >
            Software engineer at LTM in Pune. I build full-stack systems in Java, Spring Boot, Angular and React, and
            work on Guidewire PolicyCenter for insurance. I also make GenAI and machine-learning projects, like
            Perplexa, a RAG search assistant, and EvoDrive, a self-driving simulation that learns by evolution.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <a
              href="#projects"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--color-accent)] px-6 text-sm font-medium text-[var(--color-on-accent)] transition-transform hover:-translate-y-0.5"
            >
              Explore projects <ArrowUpRight size={16} />
            </a>
            <a
              href="/resume.pdf"
              download
              className="inline-flex h-11 items-center rounded-full border border-[var(--color-text)] px-6 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-text)] hover:text-[var(--color-bg)]"
            >
              Resume
            </a>
            <a href="#contact" className="inline-flex h-11 items-center px-3 text-sm font-medium text-[var(--color-text)] underline decoration-[var(--color-accent)] decoration-2 underline-offset-4">
              Contact
            </a>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("guide-power", { detail: { id: "brief" } }))}
              className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-[var(--color-text)] underline decoration-[var(--color-accent)] decoration-2 underline-offset-4"
            >
              <Zap size={14} /> 60-second brief
            </button>
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="rounded-full p-2.5 text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]">
              <GithubIcon size={20} />
            </a>
            <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="rounded-full p-2.5 text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]">
              <LinkedinIcon size={20} />
            </a>
          </motion.div>
        </div>

        {/* The guide is a small, optional companion: the proof (projects, resume, contact) stays first. */}
        <aside aria-label="Your guide" className="mx-auto w-full max-w-[320px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 lg:ml-auto">
          <div className="flex items-center gap-3">
            <PersonaAvatar id={personaId} size={64} />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{persona?.name ?? "Assistant"}</p>
              <p className="text-xs text-[var(--color-text-muted)]">{persona?.role ?? "AI assistant"}</p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
            An AI guide that answers questions about my work, using only what is on this site.
          </p>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("guide-open"))}
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--color-accent)] px-4 text-sm font-medium text-[var(--color-accent)] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-on-accent)]"
          >
            <MessageCircle size={14} /> Ask a question
          </button>
          <GuideSwitcher value={personaId} onChange={setPersona} className="mt-4" />
        </aside>
      </div>
    </section>
  );
}
