"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { profile } from "@/data/resume";

const ease = [0.22, 1, 0.36, 1] as const;

export function About() {
  return (
    <section id="about" className="scroll-mt-24 px-6 py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHeading title="Beyond the code" description="The person behind the commits." />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.3fr_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease }}
            className="space-y-5 text-[15px] leading-relaxed text-[var(--color-text-muted)] sm:text-base"
          >
            <p className="text-lg text-[var(--color-text)]">
              I&apos;m Shubham, a software engineer from Raigarh, Chhattisgarh.
            </p>
            <p>{profile.story[2]}</p>

            <div className="border-t border-[var(--color-border)] pt-5">
              <p className="font-medium text-[var(--color-text)]">In three words</p>
              <p className="mt-2 font-display text-2xl font-medium tracking-tight text-[var(--color-text)]">
                {profile.traits.map((word, i) => (
                  <span key={word}>
                    {i > 0 && <span className="text-[var(--color-accent)]"> · </span>}
                    {word}
                  </span>
                ))}
              </p>
            </div>

            <div>
              <p className="font-medium text-[var(--color-text)]">Outside work</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {profile.outsideWork.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-sm text-[var(--color-text)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.1, ease }}
            className="order-first space-y-4 lg:order-last"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] lg:aspect-[4/5]">
              <Image
                src="/shubham.jpg"
                alt="Shubham Patel, smiling, wearing headphones and looking at his phone"
                fill
                sizes="(min-width: 1024px) 380px, (min-width: 640px) 60vw, 100vw"
                className="object-cover object-[50%_28%]"
              />
            </div>
            <dl className="grid grid-cols-3 gap-3">
              {profile.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 transition-colors duration-300 hover:border-[var(--color-border-hover)]"
                >
                  <dd className="font-display text-2xl font-medium text-[var(--color-text)]">{stat.value}</dd>
                  <dt className="mt-1 text-[11px] leading-tight text-[var(--color-text-muted)]">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
