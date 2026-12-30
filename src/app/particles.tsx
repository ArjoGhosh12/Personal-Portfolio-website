import { environment } from "./environment";
import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { budgets, useQuality } from "./quality";
import * as T from "three";

// Rasterize only at layout changes. Point positions stay in CSS pixels.
function sample(el: HTMLElement, density: number) {
  const style = getComputedStyle(el),
    box = el.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  const w = (canvas.width = Math.ceil(el.offsetWidth)),
    h = (canvas.height = Math.ceil(el.offsetHeight));
  if (!w || !h) return new Float32Array();
  const ctx = canvas.getContext("2d")!;
  ctx.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
  ctx.letterSpacing = style.letterSpacing;
  const text =
    style.textTransform === "uppercase"
      ? el.innerText.toUpperCase()
      : el.innerText;
  const m = ctx.measureText(text);
  ctx.fillText(
    text,
    0,
    (h + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2,
  );
  const pixels = ctx.getImageData(0, 0, w, h).data,
    points = [];
  const step = Math.max(
    1,
    Math.sqrt(
      (w * h) /
        density /
        (innerWidth < 700 || navigator.hardwareConcurrency <= 4
          ? 21000
          : box.width < 400
            ? 33000
            : 64000),
    ),
  );
  for (let y = 0; y < h; y += step)
    for (let x = 0; x < w; x += step) {
      if (pixels[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 100)
        points.push(x, y, Math.random());
    }
  return new Float32Array(points);
}
const vertexShader = `
uniform vec2 screenSize,origin,mouse,scale;
uniform float spread,t,dpr;
varying float alpha;
void main(){
 float seed=position.z;
 vec2 p=origin+position.xy*scale;
 float a=seed*628.;
 p+=vec2(cos(a),sin(a))*spread*(35.+seed*210.)+vec2(sin(t+a),cos(t+a))*.85;
 vec2 d=p-mouse;
 float push=exp(-dot(d,d)/2900.);
 p+=d*push*1.4;
 alpha=.23+.56*seed+.2*push;
 gl_PointSize=dpr*(.98+seed*1.42);alpha*=.19+min(1.,spread*4.+push);
 gl_Position=vec4((p/screenSize*2.-1.)*vec2(1.,-1.),0.,1.);
}`;
const fragmentShader = `
uniform float night;
varying float alpha;
void main(){
 float f=1.-smoothstep(.18,.5,distance(gl_PointCoord,vec2(.5)));
 gl_FragColor=vec4(mix(vec3(1.,.76,.42),vec3(.8,.9,1.),night),f*alpha);
}`;
function Glyph({ el }: { el: HTMLElement }) {
  const ref = useRef<T.Points<T.BufferGeometry, T.ShaderMaterial>>(null);
  const [positions, set] = useState<Float32Array<ArrayBufferLike>>();
  const [uniforms] = useState(() => ({
    scale: { value: new T.Vector2(1, 1) },
    origin: { value: new T.Vector2() },
    screenSize: { value: new T.Vector2() },
    mouse: { value: new T.Vector2(-500, -500) },
    spread: { value: 1 },
    night: { value: 0 },
    t: { value: 0 },
    dpr: { value: 1 },
  }));
  const [cursor] = useState(() => new T.Vector2(-500, -500));
  const density = useQuality((s) => budgets[s.level].particles);
  const [role] = useState(() => ({
    hero: !!el.closest("h1"),
    journey: !!el.closest("#journey"),
    honour: !!el.closest(".honours"),
  }));
  const started = useRef(-1);
  useEffect(() => {
    const observer = new ResizeObserver(() => set(sample(el, density)));
    observer.observe(el);
    function move(e: PointerEvent) {
      cursor.set(e.clientX, e.clientY);
    }
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      observer.disconnect();
      el.style.removeProperty("opacity");
    };
  }, [el, cursor, density]);
  useFrame(({ clock, size, gl }, dt) => {
    const mesh = ref.current;
    if (!mesh) return;
    const b = el.getBoundingClientRect();
    mesh.visible = b.top < size.height + 40 && b.bottom > -40;
    if (!mesh.visible) return;
    const u = mesh.material.uniforms;
    if (started.current < 0 && !document.querySelector(".burn"))
      started.current = clock.elapsedTime;
    const intro =
      started.current < 0
        ? 1
        : 1 -
          T.MathUtils.smoothstep(clock.elapsedTime - started.current, 0, 1.35);
    const edge = Math.max(
      T.MathUtils.smoothstep(b.top / size.height, 0.57, 1),
      1 - T.MathUtils.smoothstep(b.bottom / size.height, 0, 0.2),
    );
    const spread = role.hero
      ? Math.max(
          intro,
          1 - T.MathUtils.smoothstep(b.bottom / size.height, 0, 0.2),
        )
      : edge;
    // Align projected glyphs with the timeline while the chapter enters.
    u.scale.value.set(b.width / el.offsetWidth, b.height / el.offsetHeight);
    const opacity = String(
      1 - (role.journey ? 0.68 : 0.24) * Math.min(1, spread * 4),
    );
    if (el.style.opacity !== opacity) el.style.setProperty("opacity", opacity);
    u.spread.value = role.honour ? spread * 0.47 : spread;
    u.t.value = clock.elapsedTime;
    u.night.value = environment.night;
    u.origin.value.set(b.left, b.top);
    u.screenSize.value.set(size.width, size.height);
    u.dpr.value = gl.getPixelRatio() / Math.sqrt(density);
    u.mouse.value.lerp(cursor, 1 - Math.exp(-12 * dt));
  });
  return positions?.length ? (
    <points ref={ref} renderOrder={10} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        depthTest={false}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </points>
  ) : null;
}
export function ParticleLayer() {
  const [elements, set] = useState<HTMLElement[]>([]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        set((old) => {
          const next = new Set(old);
          entries.forEach((e) =>
            e.isIntersecting
              ? next.add(e.target as HTMLElement)
              : next.delete(e.target as HTMLElement),
          );
          return [...next];
        }),
      { rootMargin: "200px" },
    );
    document
      .querySelectorAll(".particleText")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return elements.map((el) => (
    <Glyph key={el.closest("section")?.id + el.innerText} el={el} />
  ));
}

// Dolly through a hollow arch. Local Z separates the front and rear mouldings.
export function ParticleZoom() {
  const mesh = useRef<T.Points<T.BufferGeometry, T.ShaderMaterial>>(null);
  const [positions] = useState(() => {
    const a = new Float32Array((innerWidth < 700 ? 5200 : 12800) * 3);
    for (let i = 0; i < a.length; i += 3) {
      const u = Math.random() * 6.4,
        r =
          1 +
          0.12 * Math.random() +
          0.085 * ((i % 3) + Math.floor(Math.random() * 3));
      const angle = Math.min(Math.PI, u);
      a[i] =
        u < Math.PI ? r * Math.cos(angle) : r * (Math.random() < 0.5 ? 1 : -1);
      a[i + 1] =
        u < Math.PI ? 0.15 + r * Math.sin(angle) : 0.15 - (u - Math.PI) * 0.57;
      a[i + 2] = Math.random() * 0.61;
    }
    return a;
  });

  const [uniforms] = useState(() => ({
    pointScale: { value: 1 },
    progress: { value: 0 },
    aspect: { value: 1 },
    t: { value: 0 },
    offset: { value: 0 },
    cursor: { value: new T.Vector2(-10, -10) },
  }));
  useEffect(() => {
    function move(e: PointerEvent) {
      uniforms.cursor.value.set(
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      );
    }
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [uniforms]);
  useFrame(({ size, clock }) => {
    const top = environment.recognition;
    if (!mesh.current) return;
    mesh.current.visible = top < 1.13 && top > -0.24;
    if (!mesh.current.visible) return;
    const density = budgets[useQuality.getState().level].particles;
    mesh.current.geometry.setDrawRange(
      0,
      Math.round((positions.length / 3) * density),
    );
    const u = mesh.current.material.uniforms;
    u.pointScale.value = 1 / Math.sqrt(density);
    u.aspect.value = size.width / size.height;
    u.t.value = clock.elapsedTime;
    u.progress.value = T.MathUtils.clamp((1.13 - top) / 1.38, 0, 1);
    u.offset.value = Math.max(0, top - 0.25) * -0.91;
    u.cursor.value.copy(uniforms.cursor.value);
  });
  return (
    <points ref={mesh} renderOrder={8} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthTest={false}
        depthWrite={false}
        blending={T.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
 uniform float pointScale,progress,t,aspect,offset;uniform vec2 cursor;varying float light;
 void main(){
 vec3 p=position;
 float f=fract(p.z*212.);
 float drift=1.-smoothstep(.0,.32,progress)+smoothstep(.56,.96,progress);
 p.xy+=vec2(sin(f*532.+t*.21),cos(f*218.+t*.17))*(drift*.86+.012);
 float depth=max(.05,6.3-6.8*progress-p.z);
 vec2 q=p.xy*min(1.,aspect)*2.1/depth/vec2(aspect,1.)+vec2(0.,offset);
 vec2 d=q-cursor;q+=d*exp(-dot(d,d)*23.)*1.35;
 gl_Position=vec4(q,0.,1.);
 gl_PointSize=pointScale*clamp((6.+f*6.5)/depth,1.7,5.);
 light=(.45+.53*f)*smoothstep(.0,.21,progress)*(1.-smoothstep(.77,.99,progress));
 }`}
        fragmentShader={`varying float light;void main(){gl_FragColor=vec4(1.,.77,.44,light*(1.-smoothstep(.14,.5,length(gl_PointCoord-.5))));}`}
      />
    </points>
  );
}
