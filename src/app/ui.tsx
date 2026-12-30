"use client";
import { Component, ReactNode, useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  Flashlight,
  FlashlightOff,
  Menu,
  X,
  Rotate3D,
} from "lucide-react";

import { create } from "zustand";
import {
  contact,
  chapters,
  projects,
  skills,
  expertise,
  proficiency,
  toolNotes,
  prints,
  collections,
} from "./data";
import { environment, dayAt } from "./environment";
import Diagram from "./Diagram";
import { designs } from "./designs";
import MemorialHover from "./MemorialHover";
import RecruiterSwitch from "./RecruiterSwitch";
import { Burn } from "./burn";

const Renderer = dynamic(() => import("./renderer"), { ssr: false });
const Scene = dynamic(() => import("./renderer").then((m) => m.SlotView), {
  ssr: false,
});
const useSite = create(() => ({ motion: false, light: false }));
class Safe extends Component<{ children: ReactNode }> {
  state = { broken: false };
  componentDidCatch() {
    document.documentElement.classList.add("staticScene");
    useSite.setState({ motion: false });
  }
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
export function Stage({
  kind,
  selection = 0,
  interaction,
  pick,
  focus,
}: {
  kind: number;
  selection?: number;
  interaction?: import("./exhibits").PrintInteraction;
  pick?: (i: number) => void;
  focus?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, set] = useState(false);
  const [near, warm] = useState(false);
  const [view, selectView] = useState(0);
  const [angle, turn] = useState(0);
  const enabled = useSite((s) => s.motion);
  useEffect(() => {
    if (kind < 0) return;
    const preload = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        warm(true);
        if (enabled) void import("./scene");
        preload.disconnect();
      },
      { rootMargin: "650px" },
    );
    preload.observe(ref.current!);
    const observer = new IntersectionObserver(([e]) => set(e.isIntersecting), {
      rootMargin: "0px",
    });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      preload.disconnect();
    };
  }, [kind, enabled]);
  return (
    <div ref={ref} data-kind={kind} className={kind < 0 ? "sky" : "model"}>
      {kind < 0 ? (
        <>
          <div className="facade" />
        </>
      ) : (
        <div
          className="diagram"
          style={
            kind === 6 || !near
              ? undefined
              : {
                  background: `center/cover url(/study${kind === 12 ? 7 : kind}.webp)`,
                }
          }
          aria-hidden
        >
          {kind === 6 ? skills[selection][0] : null}
        </div>
      )}
      {enabled && kind < 0 && (
        <Safe>
          <Renderer />
        </Safe>
      )}
      {enabled && active && (
        <Safe>
          <Scene
            kind={kind}
            angle={angle}
            pick={pick}
            focus={focus}
            interaction={interaction}
            selection={kind === 6 ? selection : view}
          />
        </Safe>
      )}
      {enabled && [5, 7].includes(kind) && (
        <div className="views">
          {(kind === 5
            ? ["Biology", "Physics", "Chemistry"]
            : ["Route A", "Route B"]
          ).map((name, i) => (
            <button
              key={name}
              aria-pressed={view === i}
              onClick={() => selectView(i)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      {kind >= 0 && kind !== 12 && enabled && active && (
        <button
          className="circle rotate"
          aria-label={
            kind >= 8 && kind <= 10
              ? ["Rotate projector", "Rotate camera", "Rotate globe"][kind - 8]
              : "Rotate illustration"
          }
          onClick={() => turn((a) => a + 0.72)}
        >
          <Rotate3D size={19} />
        </button>
      )}
    </div>
  );
}
export function Controls() {
  const [open, set] = useState(false);
  const light = useSite((s) => s.light);
  useEffect(() => {
    try {
      useSite.setState({ light: localStorage.getItem("flashlight") === "on" });
    } catch {}
    const magnets = document.querySelectorAll<HTMLElement>(".primary,.touch");
    function attract(event: PointerEvent) {
      if (reduce.matches || event.pointerType !== "mouse") return;
      const el = event.currentTarget as HTMLElement;
      const b = el.getBoundingClientRect();
      el.style.transform =
        event.type === "pointerleave"
          ? ""
          : `translate(${(event.clientX - b.left - b.width / 2) * 0.075}px,${(event.clientY - b.top - b.height / 2) * 0.16}px)`;
    }
    magnets.forEach((el) => {
      el.addEventListener("pointermove", attract);
      el.addEventListener("pointerleave", attract);
    });
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    function unavailable() {
      root.classList.add("staticScene");
      useSite.setState({ motion: false });
    }
    document.addEventListener("webglcontextcreationerror", unavailable, true);
    let clean = () => {},
      version = 0;
    async function start() {
      clean();
      const run = ++version;
      const enabled =
        !reduce.matches && typeof WebGL2RenderingContext !== "undefined";
      window.addEventListener("scroll", fallback);
      root.classList.toggle("staticScene", !enabled);
      useSite.setState({ motion: enabled });
      if (reduce.matches) return;
      const { startMotion } = await import("./motion");
      if (run !== version) return;
      window.removeEventListener("scroll", fallback);
      clean = startMotion(root, sync);
    }

    const header = document.querySelector("header")!;
    const phase = document.querySelector("#phase")!;
    const slider = document.querySelector<HTMLInputElement>("#lightTime")!;
    const sections = Array.from(document.querySelectorAll("section"));
    let origin = 0,
      override: number | null = null;
    function adjust() {
      origin = dayAt(scrollY);
      override = slider.valueAsNumber / 100;
      sync();
    }
    slider.addEventListener("input", adjust);
    const links = header.querySelectorAll("a");
    let previous: string | undefined;
    function fallback() {
      sync();
    }
    function sync(natural = dayAt(scrollY)) {
      let lens = 0,
        current: string | undefined;
      for (const section of sections) {
        const u = section.getBoundingClientRect().top / innerHeight;
        if (section.id === "recognition") environment.recognition = u;
        if (u < 0.4) current = section.id;
        if (section !== sections[0] && u > 0.42 && u < 1)
          lens = Math.max(lens, Math.sin((Math.PI * (1 - u)) / 0.58));
      }
      const height = root.scrollHeight;
      // Anchor the chosen time at this scroll position. Both directions
      // interpolate monotonically to the corresponding end of the day.
      let p = natural;
      if (override !== null) {
        if (natural === origin) p = override;
        else if (natural < origin) p = (override * natural) / origin;
        else
          p = override + ((1 - override) * (natural - origin)) / (1 - origin);
        if (natural !== origin && (natural === 0 || natural === 1))
          override = null;
      }
      header.style.setProperty(
        "--progress",
        String(scrollY / Math.max(1, height - innerHeight)),
      );
      root.style.setProperty("--night", String(p));
      header.classList.toggle("solid", scrollY > 60);
      slider.value = String(Math.round(p * 100));
      const label = ["Golden Hour", "Sunset", "Twilight", "Blue Hour", "Night"][
        Math.min(4, Math.max(0, Math.round(4 * p)))
      ];
      if (phase.textContent !== label) {
        phase.textContent = label;
      }
      if (slider.getAttribute("aria-valuetext") !== label)
        slider.setAttribute("aria-valuetext", label);
      environment.lens = lens;
      environment.night = p;
      environment.remaining = height - innerHeight - scrollY;
      environment.scroll = scrollY / Math.max(1, innerHeight);
      if (previous === current) return;
      previous = current;
      links.forEach((a) =>
        a.hash === "#" + current
          ? a.setAttribute("aria-current", "location")
          : a.removeAttribute("aria-current"),
      );
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        if (document.querySelector("nav.open"))
          document.querySelector<HTMLButtonElement>(".menu")?.focus();
        else if (useSite.getState().light) {
          useSite.setState({ light: false });
          try {
            localStorage.setItem("flashlight", "off");
          } catch {}
        }
        set(false);
      }
    };
    sync();
    start();
    reduce.addEventListener("change", start);
    window.addEventListener("resize", fallback);
    window.addEventListener("keydown", escape);
    return () => {
      magnets.forEach((el) => {
        el.removeEventListener("pointermove", attract);
        el.removeEventListener("pointerleave", attract);
      });
      slider.removeEventListener("input", adjust);
      document.removeEventListener(
        "webglcontextcreationerror",
        unavailable,
        true,
      );
      version++;
      clean();
      reduce.removeEventListener("change", start);
      window.removeEventListener("scroll", fallback);
      window.removeEventListener("resize", fallback);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => {
    if (!light) return;
    let x = innerWidth / 2,
      y = innerHeight / 2,
      tx = x,
      ty = y,
      id = 0;
    const root = document.documentElement;
    root.classList.add("lit");
    const visible = new Map<HTMLElement, DOMRect | null>();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) visible.set(el, null);
        else visible.delete(el);
      }
      refresh();
    });
    const surfaces = () =>
      document.querySelectorAll<HTMLElement>(
        ".installation,.legend,.photoMosaic button,.model,figure,.honours li,.stop,details,.entry,.skillGrid button,nav a,.actions a,.tabs button,article,.chapter",
      );
    function watch() {
      surfaces().forEach((el) => observer.observe(el));
    }
    watch();
    const changes = new MutationObserver((records) => {
      if (
        !records.some(
          (r) =>
            r.target instanceof Element &&
            r.target.closest(".showcase,.skillGrid,.constellation"),
        )
      )
        return;
      observer.disconnect();
      visible.clear();
      watch();
    });
    changes.observe(document.querySelector("main")!, {
      childList: true,
      subtree: true,
    });
    function draw() {
      const k = reduced.matches ? 1 : 0.2;
      x += (tx - x) * k;
      y += (ty - y) * k;
      for (const el of visible.keys())
        visible.set(el, el.getBoundingClientRect());
      root.style.setProperty("--x", x + "px");
      root.style.setProperty("--y", y + "px");
      visible.forEach((b, el) => {
        if (!b || b.bottom < 0 || b.top > innerHeight) return;
        el.style.setProperty("--mx", x - b.left + "px");
        el.style.setProperty("--my", y - b.top + "px");
      });
      id =
        Math.abs(tx - x) + Math.abs(ty - y) > 0.2
          ? requestAnimationFrame(draw)
          : 0;
    }
    function move(e: PointerEvent) {
      tx = e.clientX;
      ty = e.clientY;
      if (!id) id = requestAnimationFrame(draw);
    }
    function refresh() {
      if (!id) id = requestAnimationFrame(draw);
    }
    function focus(e: FocusEvent) {
      if (
        !(e.target instanceof HTMLElement) ||
        !e.target.matches(":focus-visible")
      )
        return;
      const r = e.target.getBoundingClientRect();
      tx = r.left + r.width / 2;
      ty = r.top + r.height / 2;
      refresh();
    }
    window.addEventListener("focusin", focus);
    draw();
    window.addEventListener("scroll", refresh);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    return () => {
      window.removeEventListener("focusin", focus);
      observer.disconnect();
      changes.disconnect();
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", refresh);
      root.classList.remove("lit");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
    };
  }, [light]);
  return (
    <>
      <Stage kind={-1} />
      <div className="shade" />
      <div className="beam" aria-hidden>
        <span> SURVEY MODE ✦</span>
      </div>
      <Burn />
      <MemorialHover />
      <header>
        <a href="#home" aria-label="Arjo Ghosh home" onClick={() => set(false)}>
          <svg
            width="53"
            height="40"
            viewBox="0 0 64 44"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
          >
            <path d="M4 40 22 6l15 31H19M57 11a16 16 0 1 0 1 13H46" />
          </svg>
        </a>
        <nav id="links" className={open ? "open" : ""}>
          {chapters.slice(0, -1).map((n) => (
            <a key={n} href={"#" + n.toLowerCase()} onClick={() => set(false)}>
              {n}
            </a>
          ))}
          <RecruiterSwitch onToggle={() => set(false)} />
        </nav>
        <div className="tools">
          <button
            className="circle"
            aria-label="Flashlight"
            title="Flashlight"
            aria-pressed={light}
            onClick={() => {
              useSite.setState({ light: !light });
              try {
                localStorage.setItem("flashlight", !light ? "on" : "off");
              } catch {}
            }}
          >
            {light ? <FlashlightOff size={18} /> : <Flashlight size={18} />}
          </button>
          <a className="touch" href="#footer" onClick={() => set(false)}>
            Get in Touch <ArrowUpRight size={16} />
          </a>
          <button
            className="menu circle"
            aria-label="Menu"
            aria-controls="links"
            aria-expanded={open}
            onClick={() => {
              set(!open);
              if (!open)
                requestAnimationFrame(() =>
                  document.querySelector<HTMLAnchorElement>("nav a")?.focus(),
                );
            }}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
export function Lab() {
  const cancel = useRef(() => {});
  useEffect(() => () => cancel.current(), []);
  const showcase = useRef<HTMLDivElement>(null);
  const [preview, show] = useState(false);
  const interactive = useSite((s) => s.motion);
  const [cockpit, drive] = useState(false);
  const [idx, set] = useState(0),
    p = projects[idx];
  return (
    <>
      <div className="tabs" role="group" aria-label="Choose a project">
        {projects.map((item, i) => (
          <button
            key={item.name}
            onClick={() => {
              const frame = showcase.current;
              function enter() {
                set(i);
                show(false);
                drive(false);
              }
              if (
                !frame ||
                matchMedia("(prefers-reduced-motion: reduce)").matches
              ) {
                enter();
                return;
              }
              cancel.current();
              let live = true;
              cancel.current = () => {
                live = false;
              };
              void import("./motion").then(({ transition }) => {
                if (live) cancel.current = transition(frame, enter);
              });
            }}
            aria-pressed={idx === i}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="project showcase" ref={showcase} data-room={p.visual}>
        <div className="installation">
          <small className="plateID">
            Fig. 0{idx + 1} / {p.title}
          </small>
          {preview && p.screenshot ? (
            <a href={p.screenshot} className="sourceShot">
              <Image
                src={p.screenshot}
                width={1440}
                height={p.visual === 2 ? 435 : 960}
                alt={p.name + " · " + p.evidence}
                unoptimized
              />
            </a>
          ) : (
            <Stage kind={cockpit && interactive ? 12 : p.visual} />
          )}
          <div className="exhibitControls">
            {p.screenshot && (
              <button className="switch" onClick={() => show(!preview)}>
                {preview
                  ? "Return to model"
                  : p.visual === 2
                    ? "View KITTI detection"
                    : "Show application"}{" "}
                ↗
              </button>
            )}
            {p.visual === 7 && interactive && !preview && (
              <button className="switch" onClick={() => drive(!cockpit)}>
                {cockpit ? "Road view" : "Enter cockpit"} ↗
              </button>
            )}
          </div>
          <small>
            {preview
              ? p.evidence
              : cockpit
                ? "Scripted conversation / simulated cabin"
                : p.scene}
          </small>
          {cockpit && !preview && <TeaDialogue />}
          <ol className="flow" aria-label="System flow">
            {p.flow.map((node) => (
              <li key={node}>{node}</li>
            ))}
          </ol>
        </div>
        <article key={idx} aria-live="polite">
          <small>0{idx + 1} / 05</small>
          <h3>{p.name}</h3>
          <strong>{p.title}</strong>
          <h4>The Question</h4>
          <p>{p.problem}</p>
          <h4>The Approach</h4>
          <p>{p.build}</p>
          <p className="stack">{p.stack}</p>
          <div className="projectNotes">
            {[
              ["Behind the Build", p.architecture],
              ["The Experience", p.usage],
              ["Looking Forward", p.outlook],
            ].map(([label, text]) => (
              <details key={label}>
                <summary>{label}</summary>
                <p>{text}</p>
                {label === "Behind the Build" && (
                  <Diagram steps={designs[idx].steps} />
                )}
              </details>
            ))}
          </div>
          <h4>Explore the Project</h4>
          <a href={p.github + "#readme"}>
            Documentation <ArrowUpRight size={16} />
          </a>
          {p.github && (
            <a href={p.github}>
              GitHub {p.frontend ? "· Backend" : ""}
              <ArrowUpRight size={18} />
            </a>
          )}
          {p.frontend && (
            <a href={p.frontend}>
              GitHub · Frontend <ArrowUpRight size={18} />
            </a>
          )}
          {p.demo && (
            <a href={p.demo}>
              {p.visual === 0
                ? "Dashboard"
                : p.visual === 7
                  ? "Live demo"
                  : "Streamlit · may need waking"}{" "}
              <ArrowUpRight size={18} />
            </a>
          )}
          {p.docker?.map((part) => (
            <a
              key={part}
              href={"https://hub.docker.com/r/arjo123/floodwatch-" + part}
            >
              Docker {part}
              <ArrowUpRight size={18} />
            </a>
          ))}
        </article>
      </div>
    </>
  );
}
function TeaDialogue() {
  const [choice, answer] = useState("");
  return (
    <div className="dialogue">
      <p>“I need tea.”</p>
      <p aria-live="polite">
        {choice || "Would you like a café, a rest stop or a reminder?"}
      </p>
      {choice ? (
        <button onClick={() => answer("")}>Start again</button>
      ) : (
        <>
          <button
            onClick={() =>
              answer("I found a nearby café. Add it to your route?")
            }
          >
            A café
          </button>
          <button onClick={() => answer("When should I remind you?")}>
            A reminder
          </button>
        </>
      )}
    </div>
  );
}

export function Universe() {
  const [idx, set] = useState(0);
  const [tool, pick] = useState(3);
  const entry = expertise[idx];
  const level = proficiency(entry.tools[tool]);
  const note = toolNotes[entry.tools[tool]] ?? entry.note;
  return (
    <div className="project">
      <div className="constellation">
        <Stage kind={6} selection={idx} pick={pick} focus={tool} />
        <div className="legend" aria-live="polite">
          <small>{entry.name}</small>
          <h3>{entry.tools[tool]}</h3>
          <span className="skillLevel">{level}</span>
          <p>{note}</p>
          {entry.work.length > 0 && (
            <small className="examples">Category examples</small>
          )}
          {entry.work.map((n) => (
            <a key={n} href={projects[n].github}>
              {projects[n].name} <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
      </div>
      <div className="skillGrid">
        {expertise.map((group, i) => (
          <div key={group.name}>
            <button
              className="groupName"
              aria-pressed={i === idx}
              onClick={() => {
                set(i);
                pick(0);
              }}
            >
              <strong>{group.name}</strong>
            </button>
            <div className="toolList">
              {group.tools.map((name, j) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={idx === i && tool === j}
                  onClick={() => {
                    set(i);
                    pick(j);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            {idx === i && (
              <div className="mobileNote" aria-live="polite">
                <strong>{entry.tools[tool]}</strong>
                <span className="skillLevel">{level}</span>
                <p>{note}</p>
                {entry.work.length > 0 && (
                  <small className="examples">Category examples</small>
                )}
                {entry.work.map((n) => (
                  <a key={n} href={projects[n].github}>
                    {projects[n].name} ↗
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrintViewer({
  collection,
  children,
}: {
  collection: number;
  children: ReactNode;
}) {
  const sequence = collections[collection];
  const grid = collection === 1;
  const [flat, flatten] = useState(false);
  const [preview, previewAt] = useState<number | null>(null);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  function highlight(i: number | null, x = 50, y = 50) {
    if (
      i !== null &&
      (i !== preview ||
        Math.abs(origin.x - x) > 0.5 ||
        Math.abs(origin.y - y) > 0.5)
    )
      setOrigin({ x, y });
    previewAt(i);
  }
  const hovered = preview === null ? null : prints[sequence[preview]];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const touch = useRef(0);
  const motion = useSite((s) => s.motion);
  const photo = prints[sequence[index]];
  const step = (d: number) =>
    setIndex((i) => (i + d + sequence.length) % sequence.length);
  function show(i: number) {
    previewAt(null);
    setIndex(i);
    setOpen(true);
    dialog.current?.showModal();
  }
  const thumbnails = (
    <div
      className={grid ? "photoMosaic" : "contactSheet"}
      onPointerLeave={() => previewAt(null)}
      onBlur={() => previewAt(null)}
    >
      {sequence
        .map((n) => prints[n])
        .map((p, i) => (
          <button
            key={p.src}
            data-index={grid ? "0" + (i + 1) : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") highlight(i);
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) highlight(i);
            }}
            onClick={() => {
              previewAt(null);
              show(i);
            }}
            aria-label={"Open " + p.title}
          >
            <Image
              src={p.thumb}
              width={94}
              height={116}
              unoptimized
              loading="lazy"
              alt={p.alt}
            />
          </button>
        ))}
    </div>
  );
  return (
    <figure
      className={grid ? "photoFeature" : undefined}
      data-chamber={collection}
    >
      {grid ? (
        thumbnails
      ) : (
        <div className="frame" onPointerLeave={() => previewAt(null)}>
          <Stage
            kind={8 + collection}
            interaction={{
              preview: highlight,
              open: show,
              paused: preview !== null,
            }}
          />
          {hovered && (
            <div
              key={hovered.src}
              style={{
                left: origin.x + "%",
                top: Math.min(78, origin.y) + "%",
              }}
              className="expandedPrint"
              aria-hidden="true"
            >
              <Image fill unoptimized src={hovered.src} alt="" />
              <small>{hovered.title}</small>
            </div>
          )}
        </div>
      )}
      {grid && hovered && (
        <div className="photoPreview" aria-hidden="true" key={hovered.src}>
          <Image fill unoptimized src={hovered.src} alt="" />
          <small>{hovered.title}</small>
        </div>
      )}
      <figcaption>
        {children}
        {grid ? (
          <>
            {" "}
            <button className="viewPrints" onClick={() => show(0)}>
              Enter photo gallery <ArrowUpRight size={16} />
            </button>
            <div className="photoSource">
              You can view more at
              <a
                href="https://www.instagram.com/arjo_captures/"
                aria-label="@arjo_captures on Instagram"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4.25" />
                  <circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" stroke="none" />
                </svg>
                @arjo_captures
              </a>
            </div>
          </>
        ) : (
          <>
            {thumbnails}
            <button className="viewPrints" onClick={() => show(0)}>
              Enter photo gallery <ArrowUpRight size={16} />
            </button>
          </>
        )}
      </figcaption>
      <dialog
        className="printDialog"
        ref={dialog}
        data-lenis-prevent=""
        aria-label="Arjo Ghosh photo gallery"
        onClose={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        {open && (
          <>
            <div className="galleryTop">
              <small>ARJO GHOSH · Photographs</small>
              {motion && (
                <button className="flatToggle" onClick={() => flatten(!flat)}>
                  {flat ? "3D gallery" : "Full photo"}
                </button>
              )}
              <button
                className="circle"
                aria-label="Close gallery"
                onClick={() => dialog.current?.close()}
              >
                <X size={19} />
              </button>
            </div>
            <div
              className="printStage"
              onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                const delta = touch.current - e.changedTouches[0].clientX;
                if (Math.abs(delta) > 38) step(Math.sign(delta));
              }}
            >
              <Image
                className="backupPrint"
                unoptimized
                fill
                src={photo.src}
                alt={photo.alt}
              />
              {motion && !flat && (
                <Safe>
                  <Scene
                    kind={11}
                    angle={0}
                    selection={index}
                    collection={collection}
                  />
                </Safe>
              )}
            </div>
            <div className="galleryBottom">
              <button
                aria-label="Previous photograph"
                className="circle"
                onClick={() => step(-1)}
              >
                ←
              </button>
              <div aria-live="polite">
                <small>
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {String(sequence.length).padStart(2, "0")}
                </small>
                <h4>{photo.title}</h4>
                <span className="sr-only">{photo.alt}</span>
                <a href={photo.url}>
                  @{photo.handle} <ArrowUpRight size={14} />
                </a>
              </div>
              <button
                aria-label="Next photograph"
                className="circle"
                onClick={() => step(1)}
              >
                →
              </button>
            </div>
          </>
        )}
      </dialog>
    </figure>
  );
}

export function AwardDetails({
  name,
  detail,
  index,
}: {
  name: string;
  detail: string;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = "honour-detail-" + index;
  return (
    <>
      <button
        type="button"
        className="awardToggle"
        aria-controls={id}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "Hide details" : "View details"}
        <span className="sr-only"> for {name}</span>
        <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      <div
        className="awardDetails"
        id={id}
        aria-hidden={!expanded}
        inert={!expanded}
      >
        <div>
          <p>{detail}</p>
          {index < 2 && (
            <a href={contact.resume}>
              Résumé <ArrowUpRight size={14} />
            </a>
          )}
        </div>
      </div>
    </>
  );
}
