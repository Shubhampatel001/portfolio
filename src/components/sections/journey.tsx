"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/section-heading";

const ease = [0.22, 1, 0.36, 1] as const;

// Every line below restates facts already in resume.ts / profile-notes.md.
// TODO(owner): add a personal moment to any step (what pulled you in, a turning point) if you want one;
// nothing here is invented, so nothing is claimed beyond the resume.
const STEPS = [
  {
    when: "2021 – 2025",
    title: "Computer Science at KIIT",
    text: "B.Tech in Computer Science and Engineering. Learning to program became a habit of experimenting with ideas and finding out how things work.",
  },
  {
    when: "2023 – 2026",
    title: "Software engineering and full-stack",
    text: "Building web applications end to end, from small browser games to FarmAid, a loan-scheme platform for farmers that he led a five-member team on.",
  },
  {
    when: "Jun 2025 – now",
    title: "Enterprise engineering at LTM",
    text: "Working on full-stack systems in Java, Spring Boot, Angular and React, and on Guidewire PolicyCenter for insurance.",
  },
  {
    when: "2024 – now",
    title: "AI and independent projects",
    text: "Side projects in GenAI and machine learning: Perplexa, a RAG search assistant, and EvoDrive and a NEAT Flappy Bird agent that learn by evolution.",
  },
];

export function Journey() {
  return (
    <section id="journey" className="scroll-mt-24 px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeading title="The journey so far" description="From a computer science degree to enterprise engineering, with AI projects on the side." />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.07, ease }}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              <p className="font-mono text-xs text-[var(--color-accent)]">{s.when}</p>
              <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[var(--color-text)]">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
