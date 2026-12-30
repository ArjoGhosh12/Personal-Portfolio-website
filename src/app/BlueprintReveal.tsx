"use client";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { trace } from "./drawing";
import { projection } from "./projection";

import Elevation from "./MemorialElevation";

export default function BlueprintReveal() {
  const sheet = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = sheet.current!;
    projection.current = svg;
    projection.place();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(svg, { opacity: 0 }, { opacity: 1, duration: 0.12 })
        .fromTo(
          "[data-mask]",
          { attr: { x: 530, width: 1 } },
          { attr: { x: 190, width: 690 }, duration: 0.56, ease: "power2.out" },
          0,
        )
        .add(trace(svg, "[data-outline]", 0.46, 0.18), 0.02)
        .add(trace(svg, "[data-detail]", 0.35, 0.22), 0.27)
        .from("[data-guide]", { opacity: 0, duration: 0.26 }, 0.25);
    }, svg);
    return () => {
      projection.current = null;
      ctx.revert();
    };
  }, []);
  return (
    <div className="elevation">
      <div className="drawingArea">
        <svg ref={sheet} viewBox="0 0 980 656" aria-hidden="true">
          <defs>
            <pattern
              id="draft"
              width="18"
              height="18"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M18 0H0V18"
                fill="none"
                stroke="#f0d9af"
                strokeWidth=".55"
                opacity=".24"
              />
            </pattern>
            <mask id="draft-reveal">
              <rect
                data-mask=""
                x="190"
                y="0"
                width="690"
                height="420"
                fill="white"
              />
            </mask>
          </defs>
          <g mask="url(#draft-reveal)">
            <rect width="980" height="440" fill="#091626" opacity=".84" />
            <rect width="980" height="435" fill="url(#draft)" />
            <g
              fill="none"
              stroke="#faeacf"
              strokeWidth=".78"
              strokeLinejoin="round"
            >
              <Elevation />
            </g>
            <g
              fill="#f4d29a"
              fontSize="7"
              letterSpacing="1.35"
              fontFamily="monospace"
            >
              <text x="283" y="37">
                ELEVATION / 01
              </text>
              <text x="612" y="37">
                VICTORIA MEMORIAL
              </text>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
