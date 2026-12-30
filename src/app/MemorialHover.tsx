"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { projection } from "./projection";

const Drawing = lazy(() => import("./BlueprintReveal"));

export default function MemorialHover() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let active = false;
    function toggle(next: boolean) {
      if (next === active) return;
      active = next;
      setVisible(next);
    }
    const leave = () => toggle(false);
    function pointer(event: PointerEvent) {
      const touch = event.pointerType === "touch";
      if (touch && event.type === "pointermove") return;
      if (
        reduced.matches ||
        scrollY >= innerHeight ||
        !(event.target instanceof Element) ||
        event.target.closest(
          "header, button, a, input, dialog, .timeControl",
        ) ||
        !projection.contains(event.clientX, event.clientY) ||
        document.querySelector(".burn, dialog[open], nav.open") ||
        !document.querySelector(".sky[data-ready]:not(:has(canvas.lost))")
      )
        return leave();
      toggle(touch ? !active : true);
    }
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    window.addEventListener("pointermove", pointer, options);
    window.addEventListener("pointerdown", pointer, options);
    document.documentElement.addEventListener(
      "pointerleave",
      (e) => {
        if (e.pointerType !== "touch") leave();
      },
      options,
    );
    for (const name of ["scroll", "blur", "keydown", "resize", "pointercancel"])
      window.addEventListener(name, leave, options);
    reduced.addEventListener("change", leave, options);
    return () => events.abort();
  }, []);
  return visible ? (
    <Suspense fallback={null}>
      <Drawing />
    </Suspense>
  ) : null;
}
