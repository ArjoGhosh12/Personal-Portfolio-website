"use client";
import { useEffect, useRef, useState } from "react";

function ignite(canvas: HTMLCanvasElement, finish: () => void) {
  const lightweight =
    navigator.hardwareConcurrency <= 2 ||
    document.documentElement.classList.contains("staticScene");
  const gl = lightweight
    ? null
    : canvas.getContext("webgl2", {
        premultipliedAlpha: false,
        antialias: false,
      });

  canvas.width = Math.min(innerWidth, 1200);
  canvas.height = Math.round((canvas.width * innerHeight) / innerWidth);
  const paper = document.createElement("canvas");
  paper.width = canvas.width;
  paper.height = canvas.height;
  const ctx = paper.getContext("2d")!;
  ctx.fillStyle = "#ebdec3";
  ctx.fillRect(0, 0, paper.width, paper.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#332519";
  const size = Math.min(paper.width * 0.095, 72);
  ctx.translate(paper.width / 2, paper.height / 2);
  ctx.font = "italic " + size * 0.6 + "px Georgia";
  ctx.fillText("AG", 0, -size);
  ctx.font = "bold " + size + "px Arial";
  ctx.fillText("ARJO GHOSH", 0, size * 0.3);
  // Low-cost burn for browsers that cannot allocate a temporary GL surface.
  if (!gl) {
    const surface = canvas.getContext("2d");
    if (!surface) return;
    const start = performance.now();
    let frame = 0;
    function sweep(now: number) {
      const t = (now - start - 340) / 1660;
      if (t >= 1) return finish();
      const { width, height } = paper;
      const edge = new Path2D();
      edge.moveTo(width + 32, -32);
      for (let y = -32; y <= height + 32; y += 2) {
        const grain = Math.sin(y * 2.31) * 2 + Math.sin(y * 0.18) * 4;
        const x = width * (1.7 * t - (0.22 * y) / height - 0.14);
        edge.lineTo(x + Math.sin(y * 0.037) * 12 + grain, y);
      }
      edge.lineTo(width + 32, height + 32);
      surface!.clearRect(0, 0, width, height);
      surface!.save();
      surface!.clip(edge);
      surface!.drawImage(paper, 0, 0);
      surface!.lineWidth = 28;
      surface!.strokeStyle = "#402414";
      surface!.stroke(edge);
      surface!.lineWidth = 7;
      surface!.shadowBlur = 14;
      surface!.shadowColor = "#ff5700";
      surface!.strokeStyle = "#ffa631";
      surface!.stroke(edge);
      surface!.restore();
      frame = requestAnimationFrame(sweep);
    }
    sweep(start);
    return () => cancelAnimationFrame(frame);
  }
  const program = gl.createProgram()!;
  function shader(type: number, source: string) {
    const s = gl!.createShader(type)!;
    gl!.shaderSource(s, "#version 300 es\n" + source);
    gl!.compileShader(s);
    gl!.attachShader(program, s);
    gl!.deleteShader(s);
  }
  shader(
    gl.VERTEX_SHADER,
    `out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `precision highp float;
uniform float t;uniform sampler2D paper;in vec2 uv;out vec4 result;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,53.1)))*4573.7);}
float n(vec2 p){vec2 i=floor(p),u=smoothstep(0.,1.,fract(p));return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){
vec2 p=vec2(uv.x,1.-uv.y);
float f=n(p*5.)*.17+n(p*16.)*.07+n(p*53.)*.03+n(p*148.)*.012;
float grain=hash(gl_FragCoord.xy);
float d=p.x+.22*p.y+f-1.7*t+grain*.006;
if(d<-.23){result=vec4(0.);return;}
vec3 c=texture(paper,p).rgb+(grain-.5)*.09+(f-.14)*.48;
c=mix(vec3(.09,.045,.02)+grain*.09,c,smoothstep(.01,.075,d));
c+=vec3(1.,.22,.01)*exp(-abs(d)*110.)*2.+vec3(1.,.8,.35)*exp(-abs(d)*630.);
vec2 q=p*vec2(140.,75.)+vec2(t*9.,t*32.);
float spark=step(.982,hash(floor(q)))*(1.-smoothstep(.0,.23,length(fract(q)-.5)))*smoothstep(-.23,0.,d);
if(d<0.)c=mix(vec3(.52,.45,.39),vec3(1.,.56,.12),min(1.,spark*5.));
result=vec4(c,d>=0.?1.:spark+smoothstep(-.13,0.,d)*n(p*23.+t)*.45);
}`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return;
  }
  gl.useProgram(program);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
  const time = gl.getUniformLocation(program, "t");
  let elapsed = 0;
  let last = performance.now();
  const deadline = last + 3500;
  let id = 0;
  function draw() {
    const now = performance.now();
    if (
      elapsed > 0 ||
      now >= deadline ||
      document.querySelector(".sky[data-ready], .staticScene")
    ) {
      elapsed += Math.min(80, now - last);
    }
    last = now;
    if (elapsed >= 2070) return finish();
    gl!.uniform1f(time, (elapsed - 340) / 1660);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    id = requestAnimationFrame(draw);
  }
  draw();
  return () => {
    cancelAnimationFrame(id);
    gl.deleteTexture(tex);
    gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
export function Burn() {
  const [show, set] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (location.hash && location.hash !== "#home") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = requestAnimationFrame(() => {
      set(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!show || !ref.current) return;
    const close = () => set(false);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = ignite(ref.current, close);
    if (!stop) {
      const frame = requestAnimationFrame(close);
      return () => cancelAnimationFrame(frame);
    }
    motion.addEventListener("change", close);
    window.addEventListener("scroll", close);
    window.addEventListener("keydown", close);
    return () => {
      stop();
      motion.removeEventListener("change", close);
      window.removeEventListener("scroll", close);
      window.removeEventListener("keydown", close);
    };
  }, [show]);
  return show ? (
    <div className="burn">
      <canvas ref={ref} aria-hidden="true" />
      <button onClick={() => set(false)}>Skip intro ↗</button>
    </div>
  ) : null;
}
