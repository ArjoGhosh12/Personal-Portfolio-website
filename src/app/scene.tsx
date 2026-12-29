import { Canvas, useFrame } from "@react-three/fiber";
import {
  Line,
  Billboard,
  Sparkles,
  PerformanceMonitor,
} from "@react-three/drei";

import { useEffect, useMemo, useRef, useState } from "react";
import * as T from "three";
import {
  Cockpit,
  PrintRoom,
  CinemaExperience,
  TravelExperience,
} from "./exhibits";
import { ParticleLayer, ParticleZoom } from "./particles";
// In ./src/app/scene.tsx
import { VictoriaMemorialScene as VictoriaMemorialScene } from "./horizon";
import { Traffic } from "./traffic";
import { skills } from "./data";

type Props = {
  collection?: number;
  interaction?: import("./exhibits").PrintInteraction;
  kind: number;
  pick?: (index: number) => void;
  focus?: number;
  angle: number;
  selection: number;
};
type Point = [number, number, number];
const copper = "#dca969",
  blue = "#76dfff";
function Relief() {
  const geo = useMemo(() => {
    const g = new T.PlaneGeometry(4, 3, 105, 78);
    g.rotateX(-Math.PI / 2);
    const a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i),
        z = a.getZ(i);
      let h = 0;
      for (let k = 1; k <= 16; k *= 2)
        h += Math.abs(Math.sin(x * k * 2 + z) * Math.cos(z * 3 * k + x)) / k;
      a.setY(i, h * Math.min(1, Math.abs(x + 0.3 * Math.sin(z * 3))) - 0.7);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const rain = useRef<T.InstancedMesh>(null);
  const scan = useRef<T.ShaderMaterial>(null);
  const cage = useRef<T.ShaderMaterial>(null);
  const matrix = useMemo(() => new T.Matrix4(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    scan.current!.uniforms.pulse.value = (t % 6) - 2;
    cage.current!.uniforms.pulse.value = scan.current!.uniforms.pulse.value;
    for (let i = 0; i < 130; i++)
      rain.current!.setMatrixAt(
        i,
        matrix.makeTranslation(
          Math.sin(38 * i) * 1.9,
          1.9 - ((i * 0.257 + t * 1.85) % 2.6),
          Math.sin(i * 84) * 1.4,
        ),
      );
    rain.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <group rotation={[0.4, -0.39, 0]}>
      <mesh geometry={geo}>
        <shaderMaterial
          ref={scan}
          uniforms={{ pulse: { value: -2 } }}
          side={T.DoubleSide}
          vertexShader="varying vec3 p,N;void main(){p=position;N=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}"
          fragmentShader={`varying vec3 p,N;uniform float pulse;void main(){
float line=1.-smoothstep(.0,.095,abs(fract(p.y*9.)-.5));
vec3 c=mix(vec3(.055,.22,.29),vec3(.41,.79,.88),p.y+.3)*(.55+.44*N.y);
float channel=abs(p.x+.30*sin(3.*p.z));
if(p.y<-.48)c=mix(vec3(.98,.28,.13),vec3(.98,.63,.27),smoothstep(.02,.24,channel));
float water=1.-smoothstep(.025,.063,channel);
c=mix(c,vec3(.12,.62,.92)+.18*cos(p.z*16.-pulse*6.),water);
gl_FragColor=vec4(c+.24*line+.29*exp(-18.*abs(p.x-pulse)),1.);}`}
        />
      </mesh>
      <mesh geometry={geo}>
        <shaderMaterial
          ref={cage}
          wireframe
          transparent
          depthWrite={false}
          uniforms={{ pulse: { value: -2 } }}
          vertexShader="varying float x; void main(){x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.006,1.);}"
          fragmentShader="varying float x; uniform float pulse;void main(){float d=abs(x-pulse-.15);if(d>.28)discard;gl_FragColor=vec4(.6,.94,1.,.68*(1.-smoothstep(0.,.28,d)));}"
        />
      </mesh>
      <instancedMesh ref={rain} args={[undefined, undefined, 130]}>
        <boxGeometry args={[0.006, 0.11, 0.006]} />
        <meshBasicMaterial color={blue} />
      </instancedMesh>
    </group>
  );
}
function Orb() {
  const line = useRef<T.Mesh>(null);
  useFrame(({ clock, pointer }) => {
    const pos = line.current!.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setY(
        i,
        Math.sin(x * 14 + clock.elapsedTime * 5) *
          Math.cos(5 * x - clock.elapsedTime) *
          (0.28 + pointer.y * 0.17) +
          (i < pos.count / 2 ? 0.013 : -0.013),
      );
    }
    pos.needsUpdate = true;
  });
  return (
    <>
      <mesh>
        <sphereGeometry args={[1.09, 56, 40]} />
        <shaderMaterial
          vertexShader="varying vec3 n,p;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader={`varying vec3 n,p;
          void main(){
           float rim=pow(1.-abs(normalize(n).z),2.);
           float wave=p.y+.085*sin(5.*p.x+3.*p.z)+.035*cos(7.*p.z);
           float bands=pow(.5+.5*cos(wave*96.),6.);
           vec3 c=mix(vec3(.025,.09,.15),vec3(.23,.81,.97),rim+.35*bands);
           gl_FragColor=vec4(c,1.);
          }`}
        />
      </mesh>
      {[0.55, -0.62].map((tilt) => (
        <mesh key={tilt} rotation={[1.28, 0, tilt]}>
          <torusGeometry args={[1.39, 0.009, 6, 120]} />
          <meshBasicMaterial color={tilt > 0 ? copper : blue} />
        </mesh>
      ))}
      <mesh>
        <icosahedronGeometry args={[1.108, 4]} />
        <meshBasicMaterial wireframe transparent opacity={0.22} color={blue} />
      </mesh>
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 1.72, 0, 0]}
          rotation-y={-side * 0.52}
        >
          <mesh>
            <planeGeometry args={[0.91, 1.62]} />
            <meshBasicMaterial color={blue} transparent opacity={0.09} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[-0.08, 0.6 - i * 0.15, 0.02]}>
              <boxGeometry
                args={[0.24 + 0.32 * Math.abs(Math.sin(i)), 0.019, 0.012]}
              />
              <meshBasicMaterial color={blue} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh ref={line} position-z={1.25}>
        <planeGeometry args={[3.4, 0.02, 128, 1]} />
        <meshBasicMaterial side={T.DoubleSide} color={copper} />
      </mesh>
    </>
  );
}
function NodeLabel({
  word,
  position,
  active,
}: {
  word: string;
  position: Point;
  active?: boolean;
}) {
  const { canvas, width } = useMemo(() => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    ctx.font = "500 38px Arial";
    canvas.width = Math.ceil(ctx.measureText(word).width) + 36;
    canvas.height = 64;
    ctx.font = "500 38px Arial";
    ctx.fillStyle = active ? "#835632" : "#101c29";
    ctx.fillRect(0, 0, canvas.width, 64);
    ctx.fillStyle = "#ff884c";
    ctx.fillRect(0, 60, canvas.width, 4);
    ctx.fillStyle = "#fff6e7";
    ctx.fillText(word, 18, 45);
    return { canvas, width: canvas.width / 64 };
  }, [word, active]);
  const h = Math.min(0.34, 1.72 / width);
  return (
    <Billboard position={position}>
      <mesh renderOrder={5}>
        <planeGeometry args={[width * h, h]} />
        <meshBasicMaterial depthTest={false} transparent toneMapped={false}>
          <canvasTexture
            key={word}
            attach="map"
            args={[canvas]}
            colorSpace={T.SRGBColorSpace}
          />
        </meshBasicMaterial>
      </mesh>
    </Billboard>
  );
}
function Network({ kind, selection, pick, focus }: Props) {
  const signal = useRef<T.Mesh>(null);
  useFrame(({ clock }) => {
    if (signal.current)
      signal.current.position.x = ((clock.elapsedTime * 0.78) % 3.5) - 1.75;
  });
  const count = kind === 4 ? 4 : kind === 5 ? 18 : skills[selection].length - 1;
  const points: Point[] = Array.from({ length: count }, (_, i) => {
    const t = (i / count) * Math.PI * 2,
      r = kind === 5 ? 1.3 + 0.52 * Math.sin(i * 13) : 1.54;
    return kind === 4
      ? [i * 1.17 - 1.75, 0, 0]
      : [r * Math.cos(t), r * Math.sin(t), Math.sin(t * 3) * 0.67];
  });
  return (
    <>
      {kind === 5 && <Retrieval selection={selection} points={points} />}
      {kind === 5 && (
        <NodeLabel
          position={[0, 0.02, 0.6]}
          word={["Biology", "Physics", "Chemistry"][selection]}
        />
      )}
      {kind === 4 && (
        <mesh ref={signal} position-z={0.18}>
          <sphereGeometry args={[0.072, 12, 10]} />
          <meshBasicMaterial color={copper} />
        </mesh>
      )}
      {kind !== 4 && (
        <mesh>
          <icosahedronGeometry args={[0.45, 1]} />
          <meshBasicMaterial color={copper} wireframe />
        </mesh>
      )}
      {points.map((p, i) => (
        <group
          key={i}
          onClick={
            pick
              ? (e) => {
                  e.stopPropagation();
                  pick(i);
                }
              : undefined
          }
        >
          <Line
            points={[kind === 4 ? points[Math.max(0, i - 1)] : [0, 0, 0], p]}
            lineWidth={focus === i ? 2.6 : 1}
            color={focus === i ? "#f4d29a" : "#69899a"}
          />
          {kind === 5 && (
            <Line points={[points[(i + 3) % count], p]} color="#476477" />
          )}
          {kind === 6 && (
            <NodeLabel
              active={focus === i}
              word={skills[selection][i + 1]}
              position={p}
            />
          )}
          {kind === 5 && i % 3 === 0 && (
            <group
              position={p}
              rotation={[0.25, 0.34, Math.sin(i) * 0.44 + selection * 0.12]}
              scale={1.16}
            >
              <mesh>
                <boxGeometry args={[0.32, 0.49, 0.12]} />
                <meshStandardMaterial color="#faf0dc" />
              </mesh>
              <mesh position-x={-0.17}>
                <boxGeometry args={[0.035, 0.53, 0.16]} />
                <meshStandardMaterial color="#854f39" />
              </mesh>
              {[0.02, 0.1, 0.18].map((y, j) => (
                <mesh key={y} position={[0, y, 0.089]}>
                  <boxGeometry args={[j === 0 ? 0.11 : 0.21, 0.018, 0.006]} />
                  <meshBasicMaterial color="#fff3df" />
                </mesh>
              ))}
              {[-1, 1].map((z) => (
                <mesh key={z} position-z={z * 0.07}>
                  <boxGeometry args={[0.36, 0.53, 0.03]} />
                  <meshStandardMaterial
                    color={[copper, blue, "#9c9c63"][selection]}
                  />
                </mesh>
              ))}
            </group>
          )}
          <mesh position={p}>
            {kind === 4 ? (
              i === 1 ? (
                <icosahedronGeometry args={[0.4, 1]} />
              ) : (
                <boxGeometry args={[0.62, 0.92, 0.16]} />
              )
            ) : (
              <sphereGeometry args={[kind === 5 ? 0.065 : 0.14, 14, 12]} />
            )}
            <meshBasicMaterial
              color={i % 2 ? blue : copper}
              wireframe={kind === 4}
            />
          </mesh>
        </group>
      ))}
      {kind === 6 && (
        <mesh>
          <torusGeometry args={[1.54, 0.009, 6, 90]} />
          <meshBasicMaterial color={blue} />
        </mesh>
      )}
    </>
  );
}
function Retrieval({
  selection,
  points,
}: {
  selection: number;
  points: Point[];
}) {
  const dot = useRef<T.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.66;
    const origin = points[3 * ((Math.floor(t) + selection) % 6)];
    dot.current!.position.set(...origin).multiplyScalar(1 - (t % 1));
  });
  return (
    <mesh ref={dot}>
      <sphereGeometry args={[0.089, 10, 8]} />
      <meshBasicMaterial color="#fff2ae" />
    </mesh>
  );
}
function Study({ kind, angle, selection, interaction, pick, focus }: Props) {
  const ref = useRef<T.Group>(null);
  useFrame(({ pointer, clock }, dt) => {
    const g = ref.current!,
      t = clock.elapsedTime;
    if (interaction?.paused) return;
    if (kind === 12) {
      g.rotation.y = T.MathUtils.damp(g.rotation.y, pointer.x * 0.14, 4, dt);
      return;
    }
    if (kind === 2 || kind === 7) {
      g.rotation.x = T.MathUtils.damp(
        g.rotation.x,
        0.82 - pointer.y * 0.16,
        5,
        dt,
      );
      g.rotation.y = T.MathUtils.damp(
        g.rotation.y,
        angle + pointer.x * 0.24,
        5,
        dt,
      );
      return;
    }
    g.rotation.y = T.MathUtils.damp(
      g.rotation.y,
      (kind === 6 ? 0 : angle) +
        pointer.x * (interaction ? 0.095 : 0.64) +
        Math.sin(t * 0.45) * 0.19,
      5,
      dt,
    );
    g.rotation.x = T.MathUtils.damp(
      g.rotation.x,
      -pointer.y * (interaction ? 0.065 : 0.37),
      5,
      dt,
    );
    if (kind === 1) g.rotation.z = t * 0.13;
    if (kind === 6) g.rotation.z = Math.sin(t * 0.43) * 0.21 + angle;
    if (kind === 1) g.scale.setScalar(1 + 0.056 * Math.sin(3 * t));
  });
  return (
    <group ref={ref}>
      {kind === 12 ? (
        <Cockpit />
      ) : kind === 0 ? (
        <Relief />
      ) : kind === 1 ? (
        <Orb />
      ) : kind === 2 ? (
        <Traffic detection />
      ) : kind === 7 ? (
        <Traffic route={selection} />
      ) : kind === 8 ? (
        <CinemaExperience interaction={interaction} />
      ) : kind === 10 ? (
        <TravelExperience interaction={interaction} />
      ) : (
        <Network
          kind={kind}
          angle={angle}
          selection={selection}
          pick={pick}
          focus={focus}
        />
      )}
    </group>
  );
}
export default function Scene(props: Props) {
  const world = props.kind < 0;
  const [low, set] = useState(
    () => innerWidth < 760 || navigator.hardwareConcurrency <= 4,
  );
  const [paused, pause] = useState(false);
  useEffect(() => {
    function check() {
      if (document.querySelector(".printDialog[open]") || props.kind === 11) {
        pause(document.hidden || props.kind !== 11);
        return;
      }
      const visible = Array.from(
        document.querySelectorAll<HTMLElement>(".model"),
      )
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.top < innerHeight && r.bottom > 0);
      const active = visible.sort(
        (a, b) =>
          Math.abs(a.r.top + a.r.bottom - innerHeight) -
          Math.abs(b.r.top + b.r.bottom - innerHeight),
      )[0]?.el;
      pause(
        document.hidden ||
          (world ? !!active : active?.dataset.kind !== String(props.kind)),
      );
    }
    const observer = new ResizeObserver(check);
    observer.observe(document.querySelector("main")!);
    const stageObserver = new MutationObserver(check);
    stageObserver.observe(document.querySelector(".showcase")!, {
      childList: true,
      subtree: true,
    });
    document.querySelectorAll(".printDialog").forEach((el) =>
      stageObserver.observe(el, {
        attributes: true,
        attributeFilter: ["open"],
      }),
    );
    check();
    window.addEventListener("scroll", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      observer.disconnect();
      stageObserver.disconnect();
      window.removeEventListener("scroll", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [world, props.kind]);
  return (
    <Canvas
      aria-hidden="true"
      frameloop={paused ? "demand" : "always"}
      dpr={low ? 0.85 : Math.min(devicePixelRatio, 1.45)}
      gl={{ antialias: !world, alpha: true }}
      camera={{ fov: 46, position: [0, 0, world ? 5 : 5.85] }}
    >
      <PerformanceMonitor onDecline={() => set(true)} />
      {props.kind === 11 ? (
        <>
          <PrintRoom
            selection={props.selection}
            collection={props.collection ?? 0}
          />
          <Sparkles
            count={70}
            color="#f4d29a"
            size={1.7}
            speed={0.15}
            scale={[10, 6, 3]}
          />
        </>
      ) : world ? (
        <>
          <VictoriaMemorialScene />
          <ParticleLayer />
          <ParticleZoom />
          <Sparkles
            count={55}
            size={2}
            speed={0.19}
            color={copper}
            scale={[8, 4, 2]}
          />
        </>
      ) : (
        <>
          {props.kind === 9 && <color attach="background" args={["#0e1923"]} />}
          <ambientLight intensity={1.35} />
          <directionalLight position={[3, 4, 4]} intensity={2} />
          <Torch />
          <Study key={props.kind} {...props} />
        </>
      )}
    </Canvas>
  );
}

function Torch() {
  const lamp = useRef<T.PointLight>(null);
  useFrame(({ pointer, viewport }, dt) => {
    const l = lamp.current!;
    const k = 1 - Math.exp(-dt * 8);
    l.position.x += (pointer.x * viewport.width * 0.5 - l.position.x) * k;
    l.position.y += (pointer.y * viewport.height * 0.5 - l.position.y) * k;
    l.intensity +=
      ((document.documentElement.classList.contains("lit") ? 6 : 0) -
        l.intensity) *
      k;
  });
  return (
    <pointLight
      ref={lamp}
      position={[0, 0, 1.9]}
      intensity={0}
      color="#ffdba3"
      distance={4}
    />
  );
}
