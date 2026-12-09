// Ambient canvas scenes, one per guide. Each draws quiet scenery behind the page content and reacts a
// little to the pointer. Everything is original, simple geometry; colours come from the persona's CSS
// variables so light and dark each get their own look.

export type Ctx = CanvasRenderingContext2D;

export type SceneState = {
  w: number;
  h: number;
  /** Seconds since start and since last frame. */
  t: number;
  dt: number;
  /** Cursor position, and whether a mouse cursor is currently over the page. */
  mx: number;
  my: number;
  active: boolean;
  /** Smoothed scroll speed in px per 60fps frame (positive = scrolling down). */
  sv: number;
  dark: boolean;
  mobile: boolean;
  accent: string;
  alt: string;
  text: string;
};

export type Scene = {
  back: (c: Ctx, s: SceneState) => void;
};

/** Pushes a point away from the pointer. Returns the (dx, dy) shove for this frame, or zeros. */
function shove(px: number, py: number, s: SceneState, radius: number, power: number): [number, number] {
  if (!s.active) return [0, 0];
  const dx = px - s.mx;
  const dy = py - s.my;
  const d = Math.hypot(dx, dy);
  if (d >= radius || d < 0.5) return [0, 0];
  const f = (1 - d / radius) * power * s.dt;
  return [(dx / d) * f, (dy / d) * f];
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;

/** A critically-soft spring for values that should overshoot and settle. */
function spring(k = 90, d = 9) {
  let v = 0;
  let x = 0;
  return (target: number, dt: number) => {
    v += (-k * (x - target) - d * v) * dt;
    x += v * dt;
    return x;
  };
}

/* ------------------------------------------------------------------ Naruto */

function leafPath(c: Ctx) {
  c.beginPath();
  c.moveTo(0, -10);
  c.bezierCurveTo(8, -6, 8, 6, 0, 10);
  c.bezierCurveTo(-8, 6, -8, -6, 0, -10);
  c.closePath();
}

export function naruto(s0: SceneState): Scene {
  const n = s0.mobile ? 7 : 14;
  const leaves = Array.from({ length: n }, () => ({
    x: rand(0, s0.w),
    y: rand(0, s0.h),
    z: rand(0.5, 1.3),
    r: rand(0, TAU),
    vr: rand(-1.2, 1.2),
    ph: rand(0, TAU),
  }));

  return {
    back(c, s) {
      c.fillStyle = s.accent;
      c.strokeStyle = s.text;
      for (const l of leaves) {
        // Leaves drift on their own and shy away from the pointer.
        const [px, py] = shove(l.x, l.y, s, 130, 700);
        l.x += (28 * l.z + Math.sin(s.t * 0.8 + l.ph) * 14) * s.dt + px;
        l.y += 34 * l.z * s.dt - s.sv * 0.35 * l.z + py;
        l.r += l.vr * s.dt;
        if (l.y > s.h + 24) { l.y = -24; l.x = rand(0, s.w); }
        else if (l.y < -40) { l.y = s.h + 24; l.x = rand(0, s.w); }
        if (l.x > s.w + 24) l.x = -24;
        else if (l.x < -40) l.x = s.w + 24;
        c.save();
        c.translate(l.x, l.y);
        c.rotate(l.r);
        c.scale(l.z, l.z);
        c.globalAlpha = s.dark ? 0.32 : 0.26;
        leafPath(c);
        c.fill();
        c.globalAlpha = 0.25;
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(0, -9);
        c.lineTo(0, 9);
        c.stroke();
        c.restore();
      }
    },
  };
}

/* --------------------------------------------------------------- Spider-Man */

export function spiderman(): Scene {
  const sagTL = spring();
  const sagBR = spring();

  /** A quarter web fanning out from a corner; rings sag with scroll speed. */
  function web(c: Ctx, ox: number, oy: number, sx: number, sy: number, size: number, sag: number) {
    const spokes = 6;
    const pts = (rad: number, i: number) => {
      const a = (i / spokes) * (Math.PI / 2);
      return [ox + sx * Math.cos(a) * rad, oy + sy * Math.sin(a) * rad] as const;
    };
    c.beginPath();
    for (let i = 0; i <= spokes; i++) {
      const [x, y] = pts(size, i);
      c.moveTo(ox, oy);
      c.lineTo(x, y);
    }
    for (let k = 1; k <= 5; k++) {
      const rad = (size * k) / 5;
      for (let i = 0; i < spokes; i++) {
        const [x1, y1] = pts(rad, i);
        const [x2, y2] = pts(rad, i + 1);
        const [cx, cy] = pts(rad * 0.86 - sag, i + 0.5);
        c.moveTo(x1, y1);
        c.quadraticCurveTo(cx, cy, x2, y2);
      }
    }
    c.stroke();
  }

  return {
    back(c, s) {
      const size = Math.min(s.w, s.h) * (s.mobile ? 0.55 : 0.5);
      const tension = clamp(s.sv * 1.4, -34, 34);
      c.strokeStyle = s.text;
      c.lineWidth = 1;
      c.globalAlpha = s.dark ? 0.2 : 0.13;
      web(c, 0, 0, 1, 1, size, 4 + sagTL(tension, s.dt));
      web(c, s.w, s.h, -1, -1, size, 4 + sagBR(-tension, s.dt));
      c.globalAlpha = 1;
    },
  };
}

/* ---------------------------------------------------------------- Pennywise */

function balloon(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  c.ellipse(x, y, r, r * 1.2, 0, 0, TAU);
  c.fill();
  c.beginPath();
  c.moveTo(x, y + r * 1.2);
  c.lineTo(x - r * 0.18, y + r * 1.2 + r * 0.28);
  c.lineTo(x + r * 0.18, y + r * 1.2 + r * 0.28);
  c.closePath();
  c.fill();
}

export function pennywise(s0: SceneState): Scene {
  const n = s0.mobile ? 5 : 9;
  const balloons = Array.from({ length: n }, () => ({
    x: rand(0, s0.w),
    y: rand(0, s0.h),
    r: rand(16, 30),
    v: rand(18, 40),
    ph: rand(0, TAU),
  }));

  return {
    back(c, s) {
      for (const b of balloons) {
        // Balloons float up and drift away from the pointer.
        const [px, py] = shove(b.x, b.y, s, 120, 520);
        b.y -= b.v * s.dt + s.sv * 0.45 * (b.r / 24);
        b.y += py;
        b.x += Math.sin(s.t * 0.7 + b.ph) * 12 * s.dt + px;
        if (b.y < -b.r * 4) { b.y = s.h + b.r * 3; b.x = rand(0, s.w); }
        else if (b.y > s.h + b.r * 5) { b.y = -b.r * 3; b.x = rand(0, s.w); }
        c.globalAlpha = s.dark ? 0.26 : 0.2;
        c.fillStyle = s.accent;
        balloon(c, b.x, b.y, b.r);
        c.globalAlpha = 0.16;
        c.strokeStyle = s.text;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(b.x, b.y + b.r * 1.5);
        c.quadraticCurveTo(b.x + Math.sin(s.t + b.ph) * 10, b.y + b.r * 3, b.x, b.y + b.r * 4.5);
        c.stroke();
      }
      c.globalAlpha = 1;
    },
  };
}

export const SCENES: Record<string, (s: SceneState) => Scene> = { naruto, spiderman, pennywise };
