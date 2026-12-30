// Inverse of the hero shader UV mapping, in the tracing's 980 x 656 space.
export const projection = {
  current: null as SVGSVGElement | null,
  left: 0,
  top: 0,
  scale: 0,
  update(
    w: number,
    h: number,
    approach: number,
    lens: number,
    x: number,
    y: number,
  ) {
    const r = w / h,
      mobile = r < 0.87;
    const height =
      h *
      (mobile ? Math.min(0.77, r * 1.13) : Math.min(1.06, r * 0.67)) *
      (1 + 0.075 * approach + 0.08 * lens);
    this.scale = height / 656;
    this.left =
      (mobile ? 0.5 : 0.722 - 0.16 * approach) * w -
      980 * this.scale * (0.544 + 0.004 * x);
    this.top = (mobile ? 0.44 : 0.693) * h - height * (0.583 + 0.004 * y);
    if (this.current) this.place();
  },
  contains(clientX: number, clientY: number) {
    if (!this.scale) return false;
    const x = (clientX - this.left) / this.scale,
      y = (clientY - this.top) / this.scale;
    // The wings, towers, smaller cupolas, dome and finial exclude the sky and pond.
    if (x < 282 || x > 784 || y < 29 || y > 320) return false;
    if (y >= 195) return true;
    const dx = Math.abs(x - 533);
    const tower = Math.abs(dx - 210);
    return (
      (tower < 29 && y >= 107) ||
      (tower < 21 && y >= 76) ||
      (tower < 6 && y >= 56) ||
      (Math.abs(dx - 69) < 16 && y >= 160) ||
      (dx < 59 && y >= 139) ||
      dx * dx + (y - 135) ** 2 < 49 ** 2 ||
      (dx < 11 && y >= 57) ||
      (dx < 5 && y >= 29)
    );
  },
  place() {
    const el = this.current;
    if (!el) return;
    el.style.width = 980 * this.scale + "px";
    el.style.height = 656 * this.scale + "px";
    el.style.transform =
      "translate3d(" + this.left + "px," + this.top + "px,0)";
  },
};
