"use client";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import styles from "./assistant.module.css";
const Chat = lazy(() => import("./Chat"));
export default function Assistant({
  inline = false,
  professional = false,
}: {
  inline?: boolean;
  professional?: boolean;
}) {
  const label = "Ask Orion AI";
  const [mode, set] = useState<"closed" | "open" | "minimized">("closed");
  const launcher = useRef<HTMLButtonElement>(null);
  const restore = useRef(false);
  useEffect(() => {
    if (mode === "open") restore.current = true;
    else if (restore.current) launcher.current?.focus({ preventScroll: true });
  }, [mode]);
  return (
    <>
      <button
        type="button"
        ref={launcher}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={mode === "open"}
        className={inline ? styles.inline : styles.launch}
        onClick={() => set("open")}
      >
        <svg
          width="30"
          height="30"
          viewBox="0 0 36 36"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path d="M3 30h30M6 27h24M8 26V16h20v10M5 16h26M9 14Q10 6 18 5Q26 6 27 14M18 1v4M12 18v8m12-8v8M15 27v-4a3 3 0 016 0v4" />
          <path d="m18 8 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="currentColor" />
        </svg>
        <span>{label}</span>
      </button>
      {mode !== "closed" && (
        <Suspense
          fallback={
            <span role="status" className={styles.loading}>
              Opening Orion AI…
            </span>
          }
        >
          <Chat
            professional={professional}
            open={mode === "open"}
            finish={(next) => {
              set(next);
            }}
          />
        </Suspense>
      )}
    </>
  );
}
