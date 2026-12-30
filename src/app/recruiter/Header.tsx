"use client";
import { useState, useRef } from "react";
import { Menu, X } from "lucide-react";
import PortfolioMark from "../PortfolioMark";
import RecruiterSwitch from "../RecruiterSwitch";
import Assistant from "../Assistant";
import s from "./resume.module.css";

export default function Header({ labels }: { labels: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);
  return (
    <header
      className={"solid " + s.mast}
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
      <nav id="resume-links" aria-label="Portfolio" className={open ? "open" : ""}>
        {labels.map((label) => (
          <a
            key={label}
            href={label === "About" ? "#cv-about" : "#" + label.toLowerCase()}
            onClick={close}
          >
            {label}
          </a>
        ))}
        <RecruiterSwitch enabled onToggle={close} />
      </nav>
      <div className="tools">
        <Assistant inline />
        <button
          type="button"
          ref={menu}
          className="menu circle"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="resume-links"
          onClick={() => {
            setOpen(!open);
            if (!open)
              requestAnimationFrame(() =>
                document
                  .querySelector<HTMLAnchorElement>("#resume-links a")
                  ?.focus(),
              );
          }}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>
  );
}
