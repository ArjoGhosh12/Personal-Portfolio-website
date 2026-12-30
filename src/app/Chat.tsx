"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import styles from "./assistant.module.css";

type Source = { url: string; title: string };
type Turn = {
  question: string;
  answer?: string;
  sources?: Source[];
  error?: string;
};
const suggestions = [
  "Tell me about Arjo’s academic journey.",
  "Explain the architecture of FloodWatch.",
  "What AI/ML projects has Arjo developed?",
  "What professional experience does Arjo have?",
  "How does the Orion desktop assistant work?",
  "Explain the computer vision pipeline in VisionDrive.",
  "What is StudyPal?",
  "What makes the In-Car Copilot ambiguity-aware?",
  "What are Arjo’s research interests?",
  "How can I contact Arjo?",
];
// Deliberately limited Markdown. React escapes all text, including raw HTML.
function Prose({ text }: { text: string }) {
  return (
    <div className={styles.prose}>
      {text
        .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
        .map((part, i) =>
          part.startsWith("**") ? (
            <strong key={i}>{part.slice(2, -2)}</strong>
          ) : part.startsWith("`") ? (
            <code key={i}>{part.slice(1, -1)}</code>
          ) : (
            part
          ),
        )}
    </div>
  );
}
const recruiterQuestions = [
  "What is Arjo’s academic background?",
  "Summarise his software engineering experience.",
  "Which projects demonstrate his AI/ML experience?",
  "Explain the architecture of FloodWatch.",
  "What technologies does Arjo work with?",
  "What are his research interests?",
  "Where can I download his résumé?",
  "How can I contact him?",
];
export default function Chat({
  professional = false,
  open,
  finish,
}: {
  professional?: boolean;
  open: boolean;
  finish: (mode: "closed" | "minimized") => void;
}) {
  const assistant = "Orion AI";
  const dialog = useRef<HTMLDialogElement>(null),
    log = useRef<HTMLDivElement>(null),
    field = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [turns, update] = useState<Turn[]>([]),
    [question, set] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    const el = dialog.current!;
    if (!open) return;
    el.showModal();
    field.current?.focus({ preventScroll: true });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(
        el,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.24, clearProps: "transform,opacity" },
      );
    return () => {
      gsap.killTweensOf(el);
      el.close();
    };
  }, [open]);
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    const box = log.current!;
    if (!open || !turns.length) return;
    const item = box.lastElementChild!;
    box.scrollTop = Math.min(
      box.scrollHeight,
      item.getBoundingClientRect().top -
        box.getBoundingClientRect().top +
        box.scrollTop,
    );
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      item,
      { opacity: 0.5, y: 4 },
      { opacity: 1, y: 0, duration: 0.16 },
    );
    return () => {
      tween.kill();
    };
  }, [turns, open]);
  function stop() {
    if (!pending.current) return;
    pending.current.abort();
    pending.current = null;
    wait(false);
    update((items) =>
      items.map((t) =>
        t.answer || t.error ? t : { ...t, error: "Generation stopped." },
      ),
    );
  }
  function clear() {
    stop();
    update([]);
    set("");
    field.current?.focus();
  }
  function dismiss(next: "closed" | "minimized") {
    const el = dialog.current!;
    gsap.killTweensOf(el);
    if (next === "closed") stop();
    const done = () => {
      el.close();
      finish(next);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) done();
    else
      gsap.to(el, {
        opacity: 0,
        y: 6,
        duration: 0.14,
        onComplete: done,
        clearProps: "opacity,transform",
      });
  }
  async function ask(value: string) {
    const q = value.trim();
    if (!q || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    const history = turns
      .filter((t) => t.answer)
      .slice(-4)
      .map((t) => t.question);
    const previous = turns.slice(-19);
    update([...previous, { question: q }]);
    set("");
    wait(true);
    try {
      const response = await fetch("/api/ask-arjo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, history }),
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(28000),
        ]),
      });
      const body = await response.json();
      if (!controller.signal.aborted)
        update([
          ...previous,
          response.ok
            ? { question: q, answer: body.answer, sources: body.sources }
            : { question: q, error: body.error || "Please try again later." },
        ]);
    } catch {
      if (!controller.signal.aborted)
        update([
          ...previous,
          {
            question: q,
            error: "Unable to reach " + assistant + ". Please try again.",
          },
        ]);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        wait(false);
        field.current?.focus({ preventScroll: true });
      }
    }
  }
  return (
    <dialog
      className={styles.panel}
      aria-labelledby="askTitle"
      data-lenis-prevent=""
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        dismiss("minimized");
      }}
    >
      <div className={styles.top}>
        <div>
          <strong id="askTitle">{assistant}</strong>
          <p>
            {professional
              ? "Academic and professional profile"
              : "Explore my work through conversation."}
          </p>
        </div>
        <button aria-label="Minimize" onClick={() => dismiss("minimized")}>
          −
        </button>
        <button
          aria-label="Close conversation"
          onClick={() => dismiss("closed")}
        >
          ×
        </button>
      </div>
      <div ref={log} className={styles.log} role="log" aria-live="polite">
        <p>
          {professional ? (
            "Welcome to Orion AI. This assistant provides information about Arjo Ghosh’s academic qualifications, professional experience, engineering projects and technical interests, based on his verified portfolio knowledge."
          ) : (
            <>
              Welcome. I’m Orion AI, Arjo’s portfolio assistant. Explore his
              academic journey, technical experience, engineering projects and
              research interests through conversation.
            </>
          )}
        </p>
        {!turns.length && (
          <div className={styles.prompts}>
            {(professional ? recruiterQuestions : suggestions).map((q) => (
              <button key={q} onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        {turns.map((turn, i) => (
          <div className={styles.turn} key={i}>
            <b>You</b>
            <p>{turn.question}</p>
            <b>{assistant}</b>
            {turn.answer ? (
              <Prose text={turn.answer} />
            ) : (
              <p role="status">{turn.error || "Checking portfolio sources…"}</p>
            )}
            {turn.sources?.map((s) => (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.title} ↗
              </a>
            ))}
          </div>
        ))}
      </div>
      <form
        className={styles.compose}
        onSubmit={(e) => {
          e.preventDefault();
          void ask(question);
        }}
      >
        <input
          ref={field}
          maxLength={600}
          value={question}
          onChange={(e) => set(e.target.value)}
          aria-label="Ask a question"
          placeholder="Ask about Arjo’s work…"
        />
        {busy ? (
          <button key="stop" type="button" onClick={stop}>
            Stop
          </button>
        ) : (
          <button key="send" disabled={!question.trim()}>
            Send ↗
          </button>
        )}
      </form>
      <div className={styles.base}>
        <button onClick={clear}>Clear conversation</button>
        <span>AI can make mistakes.</span>
      </div>
    </dialog>
  );
}
