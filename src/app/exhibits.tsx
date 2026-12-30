import { Line, Sparkles, useTexture } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useRef, useLayoutEffect } from "react";
import * as T from "three";
import { prints, collections } from "./data";
type XYZ = [number, number, number];
const gold = "#d6ac73",
  ink = "#172035",
  ivory = "#faf0d3";
function Block({ p, s, c = ink }: { p: XYZ; s: XYZ; c?: string }) {
  return (
    <mesh position={p}>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={0.44} />
    </mesh>
  );
}
function Disc({
  p,
  r,
  d,
  c = gold,
}: {
  p: XYZ;
  r: number;
  d: number;
  c?: string;
}) {
  return (
    <mesh position={p} rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[r, r, d, 48]} />
      <meshStandardMaterial color={c} metalness={0.34} roughness={0.25} />
    </mesh>
  );
}
function imageRatio(texture: T.Texture) {
  const image = texture.image;
  if (image instanceof HTMLImageElement)
    return image.naturalWidth / image.naturalHeight;
  return 1;
}
function Screen({
  x,
  y,
  z,
  w,
  angle = 0,
  focus = 0,
}: {
  x: number;
  y: number;
  z: number;
  w: number;
  angle?: number;
  focus?: number;
}) {
  const map = useTexture(prints[focus].thumb);
  const ratio = imageRatio(map);
  const height = Math.min(w / ratio, w * 0.94);
  const width = Math.min(w, height * ratio);
  return (
    <group position={[x, y, z]} rotation-y={angle}>
      <Block
        p={[0, 0, -0.06]}
        s={[width + 0.084, height + 0.084, 0.08]}
        c={gold}
      />
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
    </group>
  );
}

function FloatingPrint({
  sequence,
  index,
  selection,
}: {
  sequence: number[];
  index: number;
  selection: number;
}) {
  const group = useRef<T.Group>(null);
  const light = useRef<T.MeshBasicMaterial>(null);
  const texture = useTexture(prints[sequence[index]].src);
  const ratio = imageRatio(texture);
  useFrame(({ viewport, pointer, clock }, dt) => {
    const g = group.current!;
    const count = sequence.length,
      half = Math.floor(count / 2);
    const delta = ((index - selection + count + half) % count) - half;
    const distance = Math.abs(delta);
    const w = Math.min(viewport.width * 0.79, 3.45 * ratio);
    const h = w / ratio;
    const x = delta * Math.min(viewport.width * 0.82, 3.5 + w * 0.34);
    const k = 1 - Math.exp(-6 * dt);
    const targetZ = distance === 0 ? 0 : -1.3 * distance;
    if (Math.abs(g.position.x - x) > 5.5 && distance >= 2) g.position.x = x;
    g.position.x +=
      k * (x - pointer.x * (0.06 + distance * 0.12) - g.position.x);
    g.position.z += k * (targetZ - g.position.z);
    g.position.y +=
      k *
      (0.18 +
        0.055 * Math.sin(clock.elapsedTime * 0.65 + index) +
        pointer.y * 0.08 -
        g.position.y);
    g.rotation.y += k * (-delta * 0.38 + pointer.x * 0.085 - g.rotation.y);
    g.rotation.x += k * (-pointer.y * 0.065 - g.rotation.x);
    g.scale.set(w, h, 1);
    light.current!.color.setScalar(
      T.MathUtils.damp(
        light.current!.color.r,
        distance === 0 ? 1 : 0.29,
        7,
        dt,
      ),
    );
    g.visible = distance < 3;
  });
  return (
    <group ref={group} position={[0, 0, -8]}>
      <Block p={[0, 0, -0.09]} s={[1.048, 1.048, 0.12]} c={gold} />
      <Block p={[0, 0, -0.031]} s={[1.038, 1.038, 0.044]} c={ink} />
      <mesh>
        <planeGeometry />
        <meshBasicMaterial ref={light} map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
export function PrintRoom({
  selection,
  collection,
}: {
  selection: number;
  collection: number;
}) {
  const sequence = collections[collection];
  return (
    <>
      <ambientLight intensity={1.3} />
      <pointLight position={[0, 2, 3]} color="#ffe7c4" intensity={32} />
      <GalleryWall />
      {collection === 1 && <CameraBody />}
      {sequence.map((n, index) => (
        <FloatingPrint
          sequence={sequence}
          key={prints[n].src}
          index={index}
          selection={selection}
        />
      ))}
    </>
  );
}
export type PrintInteraction = {
  preview: (index: number | null, x?: number, y?: number) => void;
  open: (index: number) => void;
  paused: boolean;
};
type ExhibitProps = { interaction?: PrintInteraction };

// Batch all occurrences of a photograph into a single draw call.
function tilePositions(index: number) {
  const matrices: T.Matrix4[] = [];
  const tile = new T.Object3D();
  for (let row = -3; row <= 3; row++) {
    const lat = row * 0.378;
    const count = Math.round(16 * Math.cos(lat));
    for (let column = 0; column < count; column++) {
      // Avoid repeating the first photograph at the longitude seam.
      const size = collections[2].length;
      const offset = column === count - 1 && column % size === 0 ? 2 : 0;
      if ((column + 2 * (row + 3) + offset) % size !== index) continue;
      const lon = (2 * Math.PI * column) / count;
      tile.position.setFromSphericalCoords(1.305, Math.PI / 2 - lat, lon);
      tile.lookAt(tile.position.clone().multiplyScalar(2));
      tile.scale.setScalar(0.445);
      tile.updateMatrix();
      matrices.push(tile.matrix.clone());
    }
  }
  return matrices;
}
const globeTiles = collections[2].map((_, i) => tilePositions(i));
const singleTile = [new T.Matrix4()];
function SquarePrint({
  collection,
  index,
  interaction,
}: ExhibitProps & { collection: number; index: number }) {
  const map = useTexture(prints[collections[collection][index]].thumb);
  const ratio = imageRatio(map);
  const cropX = Math.min(1, 1 / ratio),
    cropY = Math.min(1, ratio);
  const tiles = collection === 2 ? globeTiles[index] : singleTile;
  const mesh = useRef<T.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = mesh.current!;
    tiles.forEach((matrix, i) => m.setMatrixAt(i, matrix));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [tiles]);
  function expand(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    if (e.pointerType !== "mouse") return;
    const point = new T.Vector3().setFromMatrixPosition(
      tiles[e.instanceId ?? 0],
    );
    mesh.current!.localToWorld(point).project(e.camera);
    interaction?.preview(index, (1 + point.x) * 50, (1 - point.y) * 50);
  }
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, tiles.length]}
      onPointerMove={expand}
      onPointerOut={() => interaction?.preview(null)}
      onClick={(e) => {
        e.stopPropagation();
        interaction?.open(index);
      }}
    >
      <planeGeometry
        key={ratio}
        onUpdate={(g) => {
          const uv = g.attributes.uv;
          for (let i = 0; i < 4; i++)
            uv.setXY(
              i,
              0.5 + ((i % 2) - 0.5) * cropX,
              0.5 + (0.5 - Math.floor(i / 2)) * cropY,
            );
          uv.needsUpdate = true;
        }}
      />
      <meshBasicMaterial map={map} toneMapped={false} />
    </instancedMesh>
  );
}
function FilmStrip({ interaction }: ExhibitProps) {
  return (
    <group position={[0, -1.1, -1.16]} rotation={[0.075, 0, 0.09]}>
      <mesh>
        <cylinderGeometry args={[2.24, 2.24, 1.09, 64, 1, true, -1.19, 2.38]} />
        <shaderMaterial
          side={T.DoubleSide}
          vertexShader="varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader={`varying vec2 v;
void main(){
 vec2 p=abs(vec2(fract(v.x*56.)-.5, abs(v.y-.5)-.425));
 if(p.x<.29 && p.y<.038) discard;
 float edge=step(.482,abs(v.y-.5));
 gl_FragColor=vec4(mix(vec3(.25,.14,.09)+.08*sin(v.x*15.),vec3(.94,.67,.4),edge),1.);
}`}
        />
      </mesh>
      {collections[0].map((n, i) => {
        const a = (i - 2) * 0.412;
        return (
          <group
            key={n}
            position={[2.3 * Math.sin(a), 0, 2.3 * Math.cos(a)]}
            rotation-y={a}
            scale={0.765}
          >
            <SquarePrint interaction={interaction} index={i} collection={0} />
          </group>
        );
      })}
    </group>
  );
}
function Atlas() {
  const orbit = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    orbit.current!.rotation.z = clock.elapsedTime * 0.54;
  });
  return (
    <>
      <mesh rotation-y={-0.46}>
        <torusGeometry args={[1.53, 0.045, 12, 100]} />
        <meshStandardMaterial color={gold} />
      </mesh>
      <group rotation={[1.08, 0.24, 0.15]}>
        <mesh>
          <torusGeometry args={[1.79, 0.009, 6, 120]} />
          <meshBasicMaterial color={ivory} />
        </mesh>
        <group ref={orbit}>
          <group position={[1.79, 0, 0]}>
            <mesh>
              <coneGeometry args={[0.064, 0.45, 12]} />
              <meshStandardMaterial color={ivory} />
            </mesh>
            {[-1, 1].map((i) => (
              <group key={i} rotation-z={-i * 0.46}>
                <Block
                  p={[i * 0.114, 0, 0]}
                  s={[0.22, 0.067, 0.028]}
                  c={ivory}
                />
              </group>
            ))}
            <Block p={[0, -0.17, 0]} s={[0.19, 0.04, 0.04]} c={gold} />
          </group>
        </group>
      </group>
      {[
        [-1.61, 0.1, 0.34],
        [-1.81, 0.58, 0.12],
        [-1.9, 0.77, 0.08],
      ].map(([y, r, h]) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[r, r * 1.28, h, 48]} />
          <meshStandardMaterial color={gold} />
        </mesh>
      ))}
    </>
  );
}
function RepeatedParts({ holes = false }: { holes?: boolean }) {
  const ref = useRef<T.InstancedMesh>(null);
  const count = holes ? 6 : 7;
  useLayoutEffect(() => {
    const m = ref.current!;
    const matrix = new T.Matrix4();
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI) / 3;
      if (holes)
        matrix
          .makeRotationX(Math.PI / 2)
          .setPosition(0.24 * Math.cos(a), 0.24 * Math.sin(a), 0.09);
      else matrix.makeTranslation(-0.45 + i * 0.075, -0.38, 0.44);
      m.setMatrixAt(i, matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [count, holes]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      {holes ? (
        <>
          <cylinderGeometry args={[0.094, 0.094, 0.031, 48]} />
          <meshStandardMaterial color={ink} metalness={0.34} roughness={0.25} />
        </>
      ) : (
        <>
          <boxGeometry args={[0.026, 0.31, 0.024]} />
          <meshStandardMaterial color={gold} roughness={0.44} />
        </>
      )}
    </instancedMesh>
  );
}

function Reel({ x }: { x: number }) {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    g.current!.rotation.z = -clock.elapsedTime * 0.55;
  });
  return (
    <group ref={g} position={[x, 0.24, 0]}>
      <Disc p={[0, 0, 0]} r={0.39} d={0.16} />
      <Disc p={[0, 0, 0.1]} r={0.07} d={0.05} c={ink} />
      <RepeatedParts holes />
    </group>
  );
}
export function CinemaExperience({ interaction }: ExhibitProps) {
  return (
    <>
      <GalleryWall backdrop={false} />
      <Sparkles
        count={64}
        size={1.6}
        scale={[3.8, 1.8, 1.5]}
        speed={0.16}
        color="#ffc890"
      />
      <FilmStrip interaction={interaction} />
      <Screen x={0.48} y={0.53} z={-1.46} w={2.42} angle={-0.21} />
      <group position={[-1, 0.11, 0.42]} rotation-y={0.42}>
        <Reel x={-0.36} />
        <Reel x={0.47} />
        <Block p={[0, -0.38, 0]} s={[1.34, 0.67, 0.76]} c="#39353a" />
        <Block p={[0, -0.38, 0.39]} s={[1.22, 0.54, 0.025]} c={gold} />
        <Block p={[0, -0.38, 0.41]} s={[1.18, 0.5, 0.03]} c={ink} />
        <RepeatedParts />
        <Disc p={[0.33, -0.38, 0.46]} d={0.09} r={0.16} />
        <Disc p={[0.33, -0.38, 0.52]} d={0.05} r={0.12} c={ink} />
        <Block p={[0.33, -0.32, 0.552]} s={[0.02, 0.081, 0.016]} c={ivory} />
        <Block p={[0, -0.92, 0]} s={[0.22, 0.58, 0.24]} c={gold} />
        <Block p={[0, -1.15, 0]} s={[1.29, 0.1, 0.9]} />
        <group rotation-y={Math.PI / 2}>
          <Disc p={[0, -0.33, 0.8]} d={0.4} r={0.24} />
        </group>
        <mesh position={[1.74, 0.06, -0.74]} rotation={[0.0, 0.93, 2.02]}>
          <coneGeometry args={[0.92, 2.65, 32, 1, true]} />
          <meshBasicMaterial
            transparent
            depthWrite={false}
            opacity={0.14}
            color="#ffe5b4"
            side={T.DoubleSide}
          />
        </mesh>
      </group>
      <pointLight position={[0.2, 0.15, 0.8]} color="#ffe2ad" intensity={3.6} />
    </>
  );
}
export function TravelExperience({ interaction }: ExhibitProps) {
  const land = useTexture("/land.webp");
  const ref = useRef<T.Group>(null);
  useFrame((_, dt) => {
    if (!interaction?.paused)
      ref.current!.rotation.y += Math.min(dt, 0.05) * 0.095;
  });
  return (
    <>
      <GalleryWall backdrop={false} />
      <Atlas />
      <group position={[0, -1.35, -1.55]}>
        {Array.from({ length: 10 }, (_, i) => (
          <Line
            key={i}
            points={Array.from({ length: 56 }, (_, j): XYZ => {
              const x = j * 0.12 - 3.3;
              return [
                x,
                0.34 * Math.sin(x * 2.5 + i * 0.08) +
                  0.12 * Math.cos(5 * x) +
                  0.05 * Math.sin(x * 12) -
                  i * 0.08,
                i * 0.055,
              ];
            })}
            color={i % 3 === 0 ? "#c8a477" : "#4f647d"}
            transparent
            opacity={0.75}
          />
        ))}
      </group>
      <group rotation-z={0.18}>
        <group ref={ref}>
          {collections[2].map((n, i) => (
            <SquarePrint
              key={n}
              interaction={interaction}
              index={i}
              collection={2}
            />
          ))}
          <mesh>
            <sphereGeometry args={[1.26, 80, 48]} />
            <shaderMaterial
              uniforms={{ land: { value: land } }}
              vertexShader="varying vec2 v;varying vec3 n;void main(){v=uv;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
              fragmentShader={`uniform sampler2D land; varying vec2 v; varying vec3 n;void main(){
 float h=sin(6.*n.x+2.*n.z)*cos(5.*n.y)+.42*sin(14.*n.z+8.*n.y)+.16*sin(34.*n.x+19.*n.y);
 vec3 c=mix(vec3(.06,.15,.23),vec3(.58,.46,.29)+.12*cos(24.*h),texture2D(land,v).a);
 gl_FragColor=vec4(c*(.74+.39*n.y),1.);}`}
            />
          </mesh>
        </group>
      </group>
    </>
  );
}

function GalleryWall({ backdrop = true }: { backdrop?: boolean }) {
  return (
    <group position={[0, 0, -2.45]}>
      {backdrop && <Block p={[0, 0, -0.45]} s={[45, 16, 0.34]} c="#1c2632" />}
      {[-1, 1].map((sign) => (
        <group key={sign} position-x={sign * 2.54}>
          <mesh position-y={-1.2}>
            <cylinderGeometry args={[0.16, 0.21, 4, 20]} />
            <meshStandardMaterial color="#786c59" />
          </mesh>
          <Block p={[0, 0.72, 0]} s={[0.56, 0.16, 0.51]} c={gold} />
          <pointLight
            color="#ffc783"
            position={[0, 0.98, 0.3]}
            intensity={2.2}
            distance={2.7}
          />
        </group>
      ))}
      {[2.48, 2.69].map((r) => (
        <mesh key={r} position-y={0.72}>
          <torusGeometry args={[r, 0.052, 8, 64, Math.PI]} />
          <meshStandardMaterial color={gold} />
        </mesh>
      ))}
    </group>
  );
}
function CameraBody() {
  const ref = useRef<T.Group>(null);
  useFrame(({ viewport }) => {
    ref.current!.position.x = -Math.min(viewport.width * 0.28, 2.88);
  });
  return (
    <group
      ref={ref}
      position={[-1.49, -1.77, 0.72]}
      rotation={[0.16, 0.36, 0.03]}
      scale={0.32}
    >
      <Block p={[0, 0, 0]} s={[1.84, 1.08, 0.65]} c="#121924" />
      <Block p={[0, 0.46, 0]} s={[1.87, 0.2, 0.67]} c="#ccbb9e" />
      <Block p={[0, 0.64, 0]} s={[0.68, 0.35, 0.58]} c="#c0b299" />
      <Block p={[0, 0.66, 0.29]} s={[0.31, 0.13, 0.03]} />
      <Block p={[-0.62, 0.6, 0]} s={[0.26, 0.09, 0.32]} c={gold} />
      {[0.55, 0.495, 0.502, 0.462, 0.45, 0.36, 0.31, 0.25].map((r, i) => (
        <Disc
          key={i}
          p={[0, -0.06, 0.37 + i * 0.076]}
          r={r}
          d={0.086}
          c={
            [
              "#b4a694",
              "#111620",
              "#2b3741",
              "#101825",
              "#222933",
              gold,
              "#061225",
              "#153950",
            ][i]
          }
        />
      ))}
      <Disc p={[-0.08, 0.03, 0.964]} r={0.05} d={0.01} c={ivory} />
    </group>
  );
}
export function Cockpit() {
  const wheel = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    wheel.current!.rotation.z = 0.16 * Math.sin(clock.elapsedTime);
  });
  return (
    <group scale={0.92}>
      <Block p={[0, -0.64, 0]} s={[5.31, 1.68, 0.68]} c="#222d3b" />
      <Block p={[0, 0.19, 0.3]} s={[5.3, 0.05, 0.14]} c={gold} />
      <Block p={[1.04, -0.53, 0.38]} s={[2.1, 1.18, 0.12]} c="#132132" />
      {[-1, 1].map((i) => (
        <group key={i}>
          <Line
            points={[
              [i * 2.6, 0.25, 0],
              [i * 2, 1.92, -0.7],
              [0, 2, -0.7],
            ]}
            lineWidth={9}
            color="#776654"
          />
          <Line
            points={[
              [i * 1.72, 0.23, -0.4],
              [i * 0.18, 1.56, -3],
            ]}
            lineWidth={2}
            color={ivory}
          />
          <Disc
            p={[-1.15 + i * 0.44, -0.3, 0.39]}
            r={0.31}
            d={0.12}
            c="#69b0c9"
          />
          <Disc p={[-1.15 + i * 0.44, -0.3, 0.46]} r={0.272} d={0.05} c={ink} />
        </group>
      ))}
      <group ref={wheel} position={[-1.1, -0.67, 0.89]}>
        <mesh>
          <torusGeometry args={[0.77, 0.103, 12, 52]} />
          <meshStandardMaterial color="#514744" />
        </mesh>
        <Block p={[0, 0, 0]} s={[1.47, 0.13, 0.13]} />
        <Block p={[0, -0.38, 0]} s={[0.12, 0.64, 0.1]} />
        <Disc p={[0, 0, 0.05]} r={0.27} d={0.17} />
      </group>
      {Array.from({ length: 7 }, (_, i) => (
        <Line
          key={i}
          points={[
            [0.18 + i * 0.24, -1, 0.46],
            [0.5 + i * 0.24, -0.08, 0.46],
          ]}
          color="#395268"
        />
      ))}
      <Line
        points={[
          [0.3, -0.91, 0.48],
          [0.95, -0.72, 0.48],
          [0.8, -0.39, 0.48],
          [1.76, -0.2, 0.48],
        ]}
        lineWidth={4}
        color="#75cee3"
      />
      <Disc p={[1.76, -0.2, 0.5]} r={0.075} d={0.03} />
      <mesh position={[0, 0.93, -1]}>
        <icosahedronGeometry args={[0.29, 2]} />
        <meshBasicMaterial wireframe color="#72cdbd" />
      </mesh>
    </group>
  );
}
