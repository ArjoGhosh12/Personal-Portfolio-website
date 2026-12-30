import { dayAt } from "./environment";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function startMotion(root: HTMLElement, sync: (day: number) => void) {
  const lenis = new Lenis({ anchors: true, lerp: 0.13 });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  const ctx = gsap.context(() => {
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => sync(dayAt(self.scroll())),
      onRefresh: (self) => sync(dayAt(self.scroll())),
    });
    document.querySelectorAll<HTMLElement>(".chapter").forEach((el, i) => {
      const major = [0, 1, 3, 4, 7].includes(i);
      gsap.fromTo(
        el,
        { "--gate": major ? 1 : 0.56 },
        {
          "--gate": 0,
          ease: "power1.out",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "top 42%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    });
    document.querySelectorAll("h2,.chapterLine").forEach((el) => {
      const words = el.querySelectorAll(":scope > span:not(.particleText)");
      if (words.length)
        gsap.from(words, {
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
          opacity: el.closest("#about") ? 0.25 : 0.74,
          y: 16,
          stagger: 0.04,
          duration: 0.55,
        });
    });
    document
      .querySelectorAll(".stop,.frame,.story p,.honours li")
      .forEach((el) =>
        gsap.fromTo(
          el,
          {
            scale: el.matches(".story p") ? 0.98 : 0.81,
            rotationX: 5,
            transformPerspective: 950,
          },
          {
            scale: 1,
            rotationX: 0,
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "center 55%",
              scrub: true,
            },
          },
        ),
      );
    document.querySelectorAll(".hall").forEach((hall) => {
      gsap.fromTo(
        hall,
        { "--travel": 0 },
        {
          "--travel": 1,
          ease: "none",
          scrollTrigger: {
            trigger: hall.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });
    document.querySelectorAll("#interests figure").forEach((el) => {
      gsap.fromTo(
        el,
        { "--door": 1 },
        {
          "--door": 0,
          ease: "power1.out",
          scrollTrigger: {
            trigger: el,
            start: "top 98%",
            end: "top 52%",
            scrub: true,
          },
        },
      );
    });
    gsap.to(root, {
      "--approach": 1,
      ease: "none",
      scrollTrigger: {
        start: 0,
        end: () => innerHeight * 1.45,
        scrub: true,
      },
    });
  });
  let height = document.querySelector("main")!.offsetHeight;
  const observer = new ResizeObserver(([entry]) => {
    const next = Math.round(entry.contentRect.height);
    if (height === next) return;
    height = next;
    ScrollTrigger.refresh(true);
  });
  observer.observe(document.querySelector("main")!);
  return () => {
    observer.disconnect();
    ctx.revert();
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}

export function transition(frame: HTMLElement, enter: () => void) {
  const timeline = gsap.timeline();
  timeline
    .set(frame, { clipPath: "inset(0% 0% 0% 0% round 0 0 0 0)" })
    .to(frame, {
      clipPath: "inset(7% 25% 0% 25% round 50vw 50vw 0 0)",
      transformPerspective: 900,
      z: -160,
      duration: 0.19,
      ease: "power1.in",
    })
    .call(enter)
    .to(frame, {
      clipPath: "inset(0% 0% 0% 0% round 0 0 0 0)",
      z: 0,
      duration: 0.58,
      ease: "power3.out",
      clearProps: "clipPath,transform",
    });
  return () => timeline.revert();
}
