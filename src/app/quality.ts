import { create } from "zustand";

const levels = ["low", "balanced", "high"] as const;
type Level = (typeof levels)[number];

export const useQuality = create<{ level: Level }>(() => ({
  level:
    typeof window !== "undefined" &&
    (innerWidth < 760 || navigator.hardwareConcurrency <= 4)
      ? "low"
      : "balanced",
}));

export const budgets = {
  low: { dpr: 0.85, particles: 0.65 },
  balanced: { dpr: 1.25, particles: 0.88 },
  high: { dpr: 1.45, particles: 1 },
};

// Only the foreground renderer submits samples. Ignore startup and tab sleeps.
class AdaptiveQualityManager {
  private frames = 0;
  private elapsed = 0;
  private streak = 0;
  private until = 0;

  sample(seconds: number) {
    const now = performance.now();
    if (now < this.until || seconds <= 0 || seconds > 0.5) return;
    this.elapsed += seconds;
    this.frames++;
    if (this.elapsed < 2) return;
    const ms = (this.elapsed * 1000) / this.frames;
    this.frames = this.elapsed = 0;
    const direction = ms > 28 ? -1 : ms < 18 ? 1 : 0;
    this.streak =
      direction * this.streak > 0 ? this.streak + direction : direction;
    if (this.streak > -2 && this.streak < 4) return;
    const index = levels.indexOf(useQuality.getState().level);
    const limit =
      innerWidth < 760 || navigator.hardwareConcurrency <= 4 ? 0 : 2;
    const next = levels[Math.max(0, Math.min(limit, index + direction))];
    if (levels[index] !== next) useQuality.setState({ level: next });
    this.streak = 0;
    this.until = now + 8000;
  }
}

export const quality = new AdaptiveQualityManager();
