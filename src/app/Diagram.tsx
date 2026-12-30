"use client";
import { useEffect, useRef } from "react";
export default function Diagram({ steps }: { steps: (string | string[])[] }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current!,
      details = el.closest("details")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose = () => {},
      version = 0;
    function draw() {
      const id = ++version;
      dispose();
      if (!details.open || reduced.matches) return;
      void import("./drawing").then(({ trace }) => {
        if (version !== id) return;
        const tween = trace(el, "path", 0.32, 0.56);
        dispose = () => {
          tween.revert();
        };
      });
    }
    draw();
    details.addEventListener("toggle", draw);
    reduced.addEventListener("change", draw);
    return () => {
      version++;
      dispose();
      details.removeEventListener("toggle", draw);
      reduced.removeEventListener("change", draw);
    };
  }, []);
  return (
    <svg
      ref={ref}
      role="img"
      aria-label={steps
        .map((s) => (typeof s === "string" ? s : s.join(" and ")))
        .join(" to ")}
      viewBox={"0 0 360 " + steps.length * 48}
      style={{ width: "100%", maxWidth: 460, marginBlock: 16 }}
    >
      {steps.map((step, i) => {
        const columns = Array.isArray(step) ? step : [step];
        const next = steps[i + 1];
        return (
          <g key={i} transform={"translate(0 " + (17 + 48 * i) + ")"}>
            {columns.map((title, j) => {
              const x = columns.length === 1 ? 180 : 90 + 180 * j;
              const exits = !next
                ? []
                : typeof next === "string"
                  ? [180]
                  : columns.length === 1
                    ? [90, 270]
                    : [x];
              const w = columns.length === 1 ? 151 : 86;
              return (
                <g key={title} transform={"translate(" + x + " 0)"}>
                  <path
                    d={
                      "M" +
                      (-w + 7) +
                      " -14H" +
                      w +
                      "V7L" +
                      (w - 7) +
                      " 14H" +
                      -w +
                      "V-7Z"
                    }
                    fill="none"
                    stroke="currentColor"
                    opacity=".66"
                  />
                  <text
                    textAnchor="middle"
                    y="4.4"
                    fill="currentColor"
                    fontSize="13"
                  >
                    {title}
                  </text>
                  {exits.map((end) => (
                    <path
                      key={end}
                      d={"M0 14V24H" + (end - x) + "V34l-3 -4m3 4l3 -4"}
                      fill="none"
                      stroke="currentColor"
                    />
                  ))}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
