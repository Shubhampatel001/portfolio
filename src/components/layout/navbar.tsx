"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const NAV_ITEMS = [
  { id: "journey", label: "journey" },
  { id: "projects", label: "work" },
  { id: "experience", label: "experience" },
  { id: "about", label: "beyond code" },
  { id: "contact", label: "contact" },
];

export function Navbar() {
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = NAV_ITEMS.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled && "bg-[var(--color-bg)]/85 backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <button data-tip="Back to the top" onClick={() => go("hero")} className="font-display text-lg font-semibold tracking-tight text-[var(--color-text)]">
          shubham<span className="text-[var(--color-accent)]">.</span>
        </button>
        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              data-tip={`Jump to ${item.label}`}
              onClick={() => go(item.id)}
              className={cn(
                "hidden rounded-full px-3 py-1.5 text-sm transition-colors sm:block",
                active === item.id
                  ? "bg-[var(--color-text)] text-[var(--color-bg)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              )}
            >
              {item.label}
            </button>
          ))}
          <ThemeToggle />
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-full text-[var(--color-text)] sm:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </div>
      {open && (
        <div
          id="mobile-menu"
          className="border-t border-[var(--color-border)] bg-[var(--color-bg)]/95 px-6 pb-4 pt-2 backdrop-blur-md sm:hidden"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              className={cn(
                "block w-full rounded-lg px-3 py-3 text-left text-base",
                active === item.id ? "font-medium text-[var(--color-text)]" : "text-[var(--color-text-muted)]"
              )}
            >
              {item.label}
            </button>
          ))}
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block rounded-lg bg-[var(--color-text)] px-3 py-3 text-center text-base font-medium text-[var(--color-bg)]"
          >
            Resume
          </a>
        </div>
      )}
    </header>
  );
}
