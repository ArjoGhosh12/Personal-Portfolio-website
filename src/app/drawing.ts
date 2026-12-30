import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
gsap.registerPlugin(DrawSVGPlugin);
export function trace(
  target: Element,
  selector: string,
  duration: number,
  stagger: number,
) {
  return gsap.fromTo(
    target.querySelectorAll(selector),
    { drawSVG: "0%" },
    {
      drawSVG: "100%",
      duration,
      stagger: { amount: stagger },
      ease: "power1.inOut",
    },
  );
}
