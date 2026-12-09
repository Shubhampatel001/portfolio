"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { education, experience, featuredProjects, profile } from "@/data/resume";
import { LinkedinIcon } from "@/components/ui/brand-icons";
import { Overlay } from "./overlay";

/** The recruiter fast path: the whole portfolio on one screen, about a minute. */
export function Brief({ onClose }: { onClose: () => void }) {
  const top = featuredProjects.slice(0, 3);
  const job = experience[0];
  const degree = education[0];
  const row = (i: number) => ({ initial: { opacity: 0, x: -24 }, animate: { opacity: 1, x: 0 }, transition: { delay: 0.08 * i, duration: 0.25 } });

  return (
    <Overlay title="60-second brief" onClose={onClose} className="max-w-3xl">
      <motion.div {...row(0)}>
        <h2 className="font-display text-4xl font-black leading-none tracking-tight text-[var(--color-text)]">{profile.name}</h2>
        <p className="mt-2 text-[var(--color-text-muted)]">
          {profile.role} at LTM, Pune. {profile.focus.replaceAll("·", "/")}
        </p>
      </motion.div>

      <motion.dl {...row(1)} className="mt-6 grid grid-cols-3 gap-3 border-y border-[var(--color-border)] py-4">
        {profile.stats.map((s) => (
          <div key={s.label}>
            <dt className="text-xs text-[var(--color-text-muted)]">{s.label}</dt>
            <dd className="font-display text-3xl font-black text-[var(--color-accent)]">{s.value}</dd>
          </div>
        ))}
      </motion.dl>

      <motion.div {...row(2)} className="mt-5 space-y-2 text-sm">
        <p>
          <span className="font-bold text-[var(--color-text)]">Work: </span>
          <span className="text-[var(--color-text-muted)]">{job.role}, {job.company}. Java, Spring Boot, Angular and Guidewire PolicyCenter.</span>
        </p>
        <p>
          <span className="font-bold text-[var(--color-text)]">Education: </span>
          <span className="text-[var(--color-text-muted)]">{degree.degree}, {degree.school} ({degree.detail}).</span>
        </p>
        <p>
          <span className="font-bold text-[var(--color-text)]">Core stack: </span>
          <span className="text-[var(--color-text-muted)]">
            {["Java", "TypeScript", "Python", "Spring Boot", "Angular", "React", "Next.js", "PostgreSQL", "GCP"].join(" · ")}
          </span>
        </p>
        {/* TODO(owner): add "open to" roles and location only once confirmed for public display. */}
      </motion.div>

      <p className="mt-5 font-mono text-[11px] tracking-wide text-[var(--color-accent)]">three projects to start with</p>
      <motion.ul {...row(3)} className="mt-2 space-y-3">
        {top.map((p) => (
          <li key={p.slug} className="flex items-baseline justify-between gap-4">
            <span>
              <span className="font-bold text-[var(--color-text)]">{p.name}</span>
              <span className="text-[var(--color-text-muted)]"> · {p.tagline}</span>
            </span>
            {(p.demo ?? p.github) && (
              <a href={p.demo ?? p.github} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name}`} className="shrink-0 text-[var(--color-accent)]">
                <ArrowUpRight size={18} />
              </a>
            )}
          </li>
        ))}
      </motion.ul>

      <motion.div {...row(4)} className="mt-6 flex flex-wrap items-center gap-3">
        <a href={`mailto:${profile.email}`} className="rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-[var(--color-on-accent)]">
          {profile.email}
        </a>
        <a href="/resume.pdf" download className="rounded-full border border-[var(--color-text)] px-5 py-2.5 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-text)] hover:text-[var(--color-bg)]">
          Resume
        </a>
        <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="rounded-full border border-[var(--color-border)] p-2.5 text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]">
          <LinkedinIcon size={18} />
        </a>
        <span className="text-xs text-[var(--color-text-faint)]">Esc to close</span>
      </motion.div>
    </Overlay>
  );
}
