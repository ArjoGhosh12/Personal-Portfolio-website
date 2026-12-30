"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { Menu, X, Copy, Printer, ArrowUpRight } from "lucide-react";
import PortfolioMark from "../PortfolioMark";
import RecruiterSwitch from "../RecruiterSwitch";
import s from "./resume.module.css";

export function Utilities({ email }: { email: string }) {
  const [status, setStatus] = useState("Copy email");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email copied");
    } catch {
      setStatus("Select the email address to copy it manually");
    }
  }
  return (
    <>
      <button type="button" aria-live="polite" onClick={copy}>
        <Copy size={15} aria-hidden="true" />
        {status}
      </button>
      <button type="button" onClick={() => window.print()}>
        <Printer size={15} aria-hidden="true" />
        Print profile
      </button>
    </>
  );
}

type Controls = {
  contactActive: boolean;
  close: () => void;
  open: boolean;
  menu: RefObject<HTMLButtonElement | null>;
  toggle: () => void;
};
const Toolbar = createContext<Controls | null>(null);

function useToolbar() {
  const controls = useContext(Toolbar);
  if (!controls)
    throw new Error("Toolbar controls require RecruiterNavigation");
  return controls;
}

export function RecruiterNavigation({
  sections,
  labels,
  children,
}: {
  sections: Record<string, string>;
  labels: string[];
  children: ReactNode;
}) {
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState("cv-about");
  useEffect(() => {
    const targets = Object.values(sections).map((id) =>
      document.getElementById(id)!,
    );
    let frame = 0;
    function update() {
      frame = 0;
      setCompact(window.scrollY > 60);
      const current = targets
        .filter((el) => el.getBoundingClientRect().top <= 140)
        .pop();
      setActive(
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 2
          ? targets[targets.length - 1].id
          : (current?.id ?? targets[0].id),
      );
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);
  return (
    <header
      className={compact ? "solid " + s.mast : s.mast}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          close();
          menu.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <a href="#cv-about" aria-label="Arjo Ghosh home" onClick={close}>
        <PortfolioMark />
      </a>
      <nav
        id="resume-links"
        aria-label="Portfolio"
        className={open ? "open" : ""}
      >
        {labels.map((label) => {
          const id = sections[label];
          return (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
              onClick={close}
            >
              {label}
            </a>
          );
        })}
        <RecruiterSwitch enabled onToggle={close} />
      </nav>
      <Toolbar.Provider
        value={{
          contactActive: active === sections.Contact,
          close,
          open,
          menu,
          toggle: () => {
            setOpen(!open);
            if (!open)
              requestAnimationFrame(() =>
                document
                  .querySelector<HTMLAnchorElement>("#resume-links a")
                  ?.focus(),
              );
          },
        }}
      >
        {children}
      </Toolbar.Provider>
    </header>
  );
}

export function ContactLink({ id }: { id: string }) {
  const { close, contactActive } = useToolbar();
  return (
    <a
      className="touch"
      href={"#" + id}
      onClick={close}
      aria-current={contactActive ? "location" : undefined}
    >
      Get in Touch <ArrowUpRight size={16} />
    </a>
  );
}

export function MenuButton() {
  const { menu, open, toggle } = useToolbar();
  return (
    <button
      type="button"
      ref={menu}
      className="menu circle"
      aria-label="Menu"
      aria-expanded={open}
      aria-controls="resume-links"
      onClick={toggle}
    >
      {open ? <X size={18} /> : <Menu size={18} />}
    </button>
  );
}
