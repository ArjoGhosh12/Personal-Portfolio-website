import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { create } from "zustand";
import { ParticleLayer, ParticleZoom } from "./particles";
import { VictoriaMemorialScene } from "./horizon";
import type { Props } from "./scene";
import { budgets, quality, useQuality } from "./quality";

const Exhibit = lazy(() => import("./scene"));
type Slot = { node: HTMLElement; props: Props };
const useStage = create<{ active: Slot | null; visited: boolean }>(() => ({
  active: null,
  visited: false,
}));
const slots = new Map<HTMLElement, Slot>();

// Use one live foreground view, keeping the DOM clipping and native dialog layer.
function choose() {
  let active: Slot | null = null;
  let nearest = Infinity;
  for (const slot of slots.values()) {
    if (slot.props.kind === 11) {
      active = slot;
      break;
    }
    const box = slot.node.getBoundingClientRect();
    const distance = Math.abs(box.top + box.bottom - innerHeight);
    if (distance < nearest) {
      nearest = distance;
      active = slot;
    }
  }
  if (active !== useStage.getState().active)
    useStage.setState({ active, visited: true });
}

export function SlotView(props: Props) {
  const [node, attach] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!node) return;
    slots.set(node, { node, props });
    choose();
    return () => {
      slots.delete(node);
      choose();
    };
  }, [node, props]);
  return <div ref={attach} style={{ position: "absolute", inset: 0 }} />;
}

function Lifecycle({ active }: { active: boolean }) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  useFrame((_, dt) => {
    if (active) quality.sample(dt);
  });
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      canvas.classList.add("lost");
    };
    const restored = () => {
      canvas.classList.remove("lost");
      invalidate();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [gl, invalidate]);
  return null;
}

function Foreground({ slot, hidden }: { slot: Slot | null; hidden: boolean }) {
  const [host] = useState(() => {
    const element = document.createElement("div");
    element.style.cssText = "position:absolute;inset:0";
    return element;
  });
  const node = slot?.node;
  const level = useQuality((s) => s.level);
  useLayoutEffect(() => {
    node?.appendChild(host);
    return () => host.remove();
  }, [node, host]);
  const running = !!slot && !hidden && !slot.props.interaction?.paused;
  return createPortal(
    <Canvas
      aria-hidden="true"
      frameloop={running ? "always" : "demand"}
      dpr={Math.min(devicePixelRatio, budgets[level].dpr)}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 46, position: [0, 0, 5.85] }}
    >
      <Lifecycle active={running} />
      <Suspense fallback={null}>
        {slot && <Exhibit key={slot.props.kind} {...slot.props} />}
      </Suspense>
    </Canvas>,
    host,
  );
}

export default function Renderer() {
  const { active, visited } = useStage();
  const [hidden, hide] = useState(document.hidden);
  const [modal, setModal] = useState(false);
  const level = useQuality((s) => s.level);
  useEffect(() => {
    const change = () => hide(document.hidden);
    const updateModal = () =>
      setModal(!!document.querySelector(".printDialog[open]"));
    const dialogs = new MutationObserver(updateModal);
    document
      .querySelectorAll(".printDialog")
      .forEach((dialog) =>
        dialogs.observe(dialog, {
          attributes: true,
          attributeFilter: ["open"],
        }),
      );
    updateModal();
    const scroll = () => {
      if (slots.size > 1) choose();
    };
    window.addEventListener("scroll", scroll);
    document.addEventListener("visibilitychange", change);
    return () => {
      dialogs.disconnect();
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("visibilitychange", change);
    };
  }, []);
  const running = !active && !hidden && !modal;
  return (
    <>
      <Canvas
        aria-hidden="true"
        frameloop={running ? "always" : "demand"}
        dpr={Math.min(devicePixelRatio, budgets[level].dpr)}
        gl={{ antialias: false, alpha: true }}
        camera={{ fov: 46, position: [0, 0, 5] }}
      >
        <Lifecycle active={running} />
        <VictoriaMemorialScene />
        <ParticleLayer />
        <ParticleZoom />
        <Sparkles
          count={55}
          size={2}
          speed={0.19}
          color="#dca969"
          scale={[8, 4, 2]}
        />
      </Canvas>
      {visited && (
        <Foreground
          slot={active}
          hidden={hidden || (modal && active?.props.kind !== 11)}
        />
      )}
    </>
  );
}
