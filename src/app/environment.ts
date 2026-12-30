// One layout sample per scroll update, shared by the DOM and shader passes.
export const environment = {
  lens: 0,
  night: 0,
  remaining: Infinity,
  scroll: 0,
  recognition: Infinity,
};

export function dayAt(y: number) {
  return Math.min(1, Math.max(0, y / (Math.max(1, innerHeight) * 1.24)));
}
