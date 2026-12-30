"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import styles from "./switch.module.css";

export default function RecruiterSwitch({
  enabled = false,
  onToggle,
}: {
  enabled?: boolean;
  onToggle?: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className={styles.toggle}
      role="switch"
      aria-checked={pending ? !enabled : enabled}
      disabled={pending}
      title={
        enabled
          ? "Return to the cinematic portfolio"
          : "Open the recruiter résumé"
      }
      onClick={() => {
        onToggle?.();
        startTransition(() => router.push(enabled ? "/" : "/recruiter"));
      }}
    >
      Recruiter Mode
      <span className={styles.track} aria-hidden="true" />
    </button>
  );
}
