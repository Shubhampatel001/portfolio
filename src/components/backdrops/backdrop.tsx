"use client";

import { useEffect, useRef } from "react";
import { DEFAULT_PERSONA } from "@/lib/personas";
import { usePersona } from "@/lib/persona-store";
import type { SceneState } from "./scenes";

/**
 * One fixed canvas behind the page with the active guide's quiet scenery.
 * Nothing runs for the neutral guide, with reduced motion, or while the tab is hidden.
 */
export function Backdrop() {
  const persona = usePersona();
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // The scene code only loads once a guide is chosen.
    if (persona === DEFAULT_PERSONA) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    import("./scenes").then(({ SCENES }) => {
      const make = SCENES[persona];
      if (!cancelled && make) stop = start(make);
    });
    return () => {
      cancelled = true;
      stop?.();
    };

    function start(make: (s: SceneState) => { back: (c: CanvasRenderingContext2D, s: SceneState) => void }) {
      const cv = canvas.current;
      const ctx = cv?.getContext("2d");
      if (!cv || !ctx) return undefined;

      const root = document.documentElement;
      const s: SceneState = {
        w: 0, h: 0, t: 0, dt: 0, mx: 0, my: 0, active: false, sv: 0,
        dark: false, mobile: false, accent: "#000", alt: "#000", text: "#000",
      };
      let dpr = 1;

      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        s.w = window.innerWidth;
        s.h = window.innerHeight;
        s.mobile = s.w < 640;
        cv.width = Math.round(s.w * dpr);
        cv.height = Math.round(s.h * dpr);
      };
      const readColors = () => {
        const cs = getComputedStyle(root);
        s.accent = cs.getPropertyValue("--color-accent").trim() || "#000";
        s.alt = cs.getPropertyValue("--color-lime").trim() || s.accent;
        s.text = cs.getPropertyValue("--color-text").trim() || "#000";
        s.dark = root.dataset.theme === "dark";
      };
      resize();
      readColors();
      const scene = make(s);

      const themeObs = new MutationObserver(readColors);
      themeObs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        s.mx = e.clientX;
        s.my = e.clientY;
        s.active = true;
      };
      const onLeave = () => (s.active = false);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("mouseleave", onLeave);
      window.addEventListener("resize", resize);

      let raf = 0;
      let prev = performance.now();
      let prevY = window.scrollY;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (document.hidden) {
          prev = now;
          return;
        }
        s.dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;
        s.t += s.dt;
        const y = window.scrollY;
        const perFrame = s.dt > 0 ? (y - prevY) / (s.dt * 60) : 0;
        prevY = y;
        s.sv += (perFrame - s.sv) * 0.2;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, s.w, s.h);
        scene.back(ctx, s);
        ctx.globalAlpha = 1;
      };
      raf = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(raf);
        themeObs.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("mouseleave", onLeave);
        window.removeEventListener("resize", resize);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
      };
    }
  }, [persona]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-screen w-screen" />;
}
