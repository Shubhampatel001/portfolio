"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { PowerId } from "@/lib/personas";
import { Brief } from "./brief";
import { Detective } from "./detective";
import { Swing } from "./swing";
import { Wall } from "./wall";

/** Listens for `guide-power` events (from the dock and the hero) and runs the active guide's power. */
export function PowerHost() {
  const [active, setActive] = useState<PowerId | null>(null);

  const close = useCallback(() => setActive(null), []);

  useEffect(() => {
    const onPower = (e: Event) => {
      const id = (e as CustomEvent<{ id: PowerId }>).detail.id;
      setActive((cur) => (cur === id ? null : id));
    };
    window.addEventListener("guide-power", onPower);
    return () => {
      window.removeEventListener("guide-power", onPower);
    };
  }, []);

  return (
    <AnimatePresence>
      {active === "clones" && <Wall key="clones" onClose={close} />}
      {active === "brief" && <Brief key="brief" onClose={close} />}
      {active === "swing" && <Swing key="swing" onClose={close} />}
      {active === "detective" && <Detective key="detective" onClose={close} />}
    </AnimatePresence>
  );
}
