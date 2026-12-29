import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as T from "three";

type Track = T.CatmullRomCurve3;
const up = new T.Vector3(0, 1, 0);
function makeTrack(route: number) {
  const path = route
    ? [
        [-1.9, -0.98],
        [-0.6, -1.4],
        [0.6, -0.8],
        [1.85, -0.65],
        [2, 0.56],
        [1.15, 1.35],
        [-0.32, 1.04],
        [-1.92, 0.74],
      ]
    : [
        [-1.94, -0.72],
        [-1.14, -1.37],
        [0.38, -1.38],
        [1.85, -0.62],
        [2, 0.48],
        [1.18, 1.13],
        [-0.6, 1.32],
        [-1.94, 0.88],
      ];
  return new T.CatmullRomCurve3(
    path.map(([x, z]) => new T.Vector3(x, 0, z)),
    true,
  );
}
function position(track: Track, u: number, lane: number) {
  const p = track.getPointAt(u);
  return p.addScaledVector(track.getTangentAt(u).cross(up), lane);
}
function ribbon(track: Track) {
  const vertices: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= 128; i++) {
    for (const sign of [-1, 1])
      vertices.push(...position(track, i / 128, sign * 0.45).toArray());
    const a = i * 2;
    if (i < 128) indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
function profile(points: number[][]) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  shape.closePath();
  return shape;
}
const chassis = profile([
  [-0.31, 0.07],
  [-0.31, 0.165],
  [-0.19, 0.181],
  [0.17, 0.18],
  [0.3, 0.15],
  [0.32, 0.09],
  [0.29, 0.06],
]);
const cabin = profile([
  [-0.215, 0.165],
  [-0.126, 0.26],
  [0.064, 0.26],
  [0.184, 0.165],
]);
const paint = [
  "#f9b056",
  "#85b4d1",
  "#e9e3d8",
  "#d86856",
  "#95a4c1",
  "#f5e4ac",
];
function Car({
  track,
  index,
  detection,
}: {
  track: Track;
  index: number;
  detection: boolean;
}) {
  const car = useRef<T.Group>(null);
  const direction = index % 2 ? -1 : 1;
  const t = useRef(index / 6);
  const normal = useMemo(() => new T.Vector3(), []);
  useFrame((_, dt) => {
    t.current =
      (t.current +
        1 +
        direction * Math.min(0.05, dt) * (direction === 1 ? 0.084 : 0.071)) %
      1;
    const body = car.current!;
    track.getPointAt(t.current, body.position);
    track.getTangentAt(t.current, normal);
    body.rotation.y = Math.atan2(-normal.z * direction, normal.x * direction);
    body.position.addScaledVector(normal.cross(up), direction * 0.22);
  });
  const color = paint[index];
  return (
    <group ref={car}>
      <mesh position-z={-0.145}>
        <extrudeGeometry
          args={[
            chassis,
            {
              depth: 0.29,
              bevelSegments: 2,
              bevelThickness: 0.018,
              bevelSize: 0.017,
            },
          ]}
        />
        <meshStandardMaterial color={color} roughness={0.34} />
      </mesh>
      <mesh position-z={-0.126}>
        <extrudeGeometry
          args={[
            cabin,
            {
              depth: 0.252,
              bevelSegments: 1,
              bevelThickness: 0.012,
              bevelSize: 0.009,
            },
          ]}
        />
        <meshStandardMaterial color="#1c3041" roughness={0.22} />
      </mesh>
      <mesh position={[-0.031, 0.274, 0]}>
        <boxGeometry args={[0.21, 0.015, 0.248]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.2, 0.074, 0]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.074, 0.074, 0.34, 14]} />
            <meshStandardMaterial color="#0b1019" />
          </mesh>
          <mesh position={[side * 0.308, 0.126, 0]}>
            <boxGeometry args={[0.026, 0.037, 0.255]} />
            <meshBasicMaterial color={side > 0 ? "#fff6da" : "#ff4936"} />
          </mesh>
        </group>
      ))}
      {detection ? (
        <mesh position-y={0.19}>
          <boxGeometry args={[0.77, 0.396, 0.433]} />
          <meshBasicMaterial
            color={index === 0 ? "#f48154" : "#79dce5"}
            wireframe
            transparent
            opacity={0.68}
          />
        </mesh>
      ) : (
        index === 0 && (
          <group position-y={0.56}>
            <mesh rotation-z={Math.PI}>
              <coneGeometry args={[0.11, 0.19, 4]} />
              <meshBasicMaterial color="#ffcc7a" />
            </mesh>
            <mesh rotation-x={Math.PI / 2} position-y={-0.53}>
              <torusGeometry args={[0.39, 0.012, 6, 42]} />
              <meshBasicMaterial color="#ffcc7a" />
            </mesh>
          </group>
        )
      )}
    </group>
  );
}
function Street({
  track,
  offset,
  dashed = false,
}: {
  track: Track;
  offset: number;
  dashed?: boolean;
}) {
  const points = useMemo(
    () =>
      Array.from({ length: 129 }, (_, i) => position(track, i / 128, offset)),
    [track, offset],
  );
  return (
    <Line
      position-y={0.014}
      points={points}
      color={dashed ? "#ede7d4" : offset === 0.22 ? "#f9b056" : "#6992ac"}
      lineWidth={dashed ? 1.1 : 1.8}
      dashed={dashed}
      dashSize={0.13}
      gapSize={0.12}
    />
  );
}
export function Traffic({
  route = 0,
  detection = false,
}: {
  route?: number;
  detection?: boolean;
}) {
  const track = useMemo(() => makeTrack(route), [route]);
  const ground = useMemo(() => ribbon(track), [track]);
  useEffect(() => () => ground.dispose(), [ground]);
  return (
    <group scale={0.89} position-y={0.15}>
      <mesh>
        <primitive object={ground} attach="geometry" />
        <meshStandardMaterial color="#354358" side={T.DoubleSide} />
      </mesh>
      <Street track={track} offset={0} dashed />
      {[-0.44, 0.44].map((x) => (
        <Street key={x} track={track} offset={x} />
      ))}
      {detection && <Scanner />}
      {!detection && <Street track={track} offset={0.22} />}
      {paint.map((_, i) => (
        <Car key={i} index={i} track={track} detection={detection} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const p = position(track, i / 12, 0.5);
        return (
          <group key={i} position={p}>
            <mesh position-y={0.22}>
              <cylinderGeometry args={[0.012, 0.02, 0.44, 6]} />
              <meshStandardMaterial color="#9a8879" />
            </mesh>
            <mesh position-y={0.46}>
              <sphereGeometry args={[0.043, 8, 6]} />
              <meshBasicMaterial color="#ffdda4" />
            </mesh>
          </group>
        );
      })}
      {!detection &&
        [-1.08, -0.54, 0, 0.55, 1.07].map((x, i) => {
          const h = [0.5, 0.91, 1.32, 0.72, 0.47][i];
          return (
            <group key={x} position={[x, 0, -0.13]}>
              <mesh position-y={h / 2}>
                <boxGeometry args={[0.425, h, 0.4]} />
                <meshStandardMaterial color="#30465f" />
              </mesh>
              {Array.from({ length: Math.floor(h / 0.14) }, (_, j) => (
                <mesh key={j} position-y={0.09 + j * 0.14}>
                  <boxGeometry args={[0.434, 0.045, 0.41]} />
                  <meshBasicMaterial
                    color={(i + j) % 3 === 0 ? "#ffd697" : "#7298ac"}
                  />
                </mesh>
              ))}
            </group>
          );
        })}
    </group>
  );
}

function Scanner() {
  const sweep = useRef<T.Group>(null);
  useFrame((_, dt) => {
    sweep.current!.rotation.y += Math.min(0.05, dt) * 1.4;
  });
  return (
    <group position-y={0.045}>
      {[0.32, 0.62, 0.92].map((r) => (
        <mesh key={r} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[r - 0.01, r, 64]} />
          <meshBasicMaterial
            transparent
            opacity={0.54}
            color="#71c8e2"
            side={T.DoubleSide}
          />
        </mesh>
      ))}
      <group ref={sweep}>
        <mesh rotation-x={-Math.PI / 2}>
          <circleGeometry args={[2.1, 36, 0, 0.49]} />
          <meshBasicMaterial
            transparent
            opacity={0.17}
            depthWrite={false}
            side={T.DoubleSide}
            color="#79dce5"
          />
        </mesh>
        <mesh position-x={1.05}>
          <boxGeometry args={[2.1, 0.015, 0.018]} />
          <meshBasicMaterial color="#79dce5" />
        </mesh>
      </group>
    </group>
  );
}
