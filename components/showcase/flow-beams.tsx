"use client";

import * as React from "react";

import type { AnimatedBeamProps } from "@/components/magicui/animated-beam";
import { useAfterIdle } from "@/components/magicui/use-after-idle";

/**
 * MM162 (pattern from media-manipulator-ui's MM157 journey beams): the travelling light on a
 * showcase flow diagram. The diagram is server HTML (showcase-flow.tsx); this island adds Magic
 * UI Animated Beams between consecutive `[data-flow-node]`s of its parent, one after another
 * on a slow loop, and lights each node's lamp (`wa-flow-node` in app/globals.css) as its beam
 * arrives.
 *
 *  - `motion` stays out of the first load: the beam module is an import() fetched after idle.
 *  - The beams read the nodes' positions, so they follow the layout: a row on desktop, a
 *    column on phones.
 *  - Runs regardless of reduced motion (the page root carries `.wa-motion-always`).
 */
type Beam = React.ComponentType<AnimatedBeamProps>;
type NodeRef = React.RefObject<HTMLElement | null>;

export function FlowBeams({ step = 1.1, duration = 2, pause = 1.4 }: { step?: number; duration?: number; pause?: number }) {
  const idle = useAfterIdle();
  const anchor = React.useRef<HTMLSpanElement>(null);
  const containerRef = React.useRef<HTMLElement | null>(null);
  const [beam, setBeam] = React.useState<{ Beam: Beam; nodes: NodeRef[] } | null>(null);
  const arrive = 0.57 * duration;

  React.useEffect(() => {
    const container = anchor.current?.parentElement;
    if (!idle || !container) return;
    let live = true;
    import("@/components/magicui/animated-beam").then(
      (m) => {
        if (!live) return;
        const nodes = Array.from(container.querySelectorAll<HTMLElement>("[data-flow-node]"));
        const cycle = (Math.max(nodes.length - 1, 1) - 1) * step + duration + pause;
        containerRef.current = container;
        container.style.setProperty("--flow-step", `${step}s`);
        container.style.setProperty("--flow-cycle", `${cycle}s`);
        container.style.setProperty("--flow-lead", `${step - arrive}s`);
        container.style.setProperty("--flow-peak", `${0.04 * cycle}s`);
        container.dataset.beam = "on";
        setBeam({ Beam: m.AnimatedBeam, nodes: nodes.map((el) => ({ current: el })) });
      },
      () => undefined
    );
    return () => {
      live = false;
      delete container.dataset.beam;
    };
  }, [idle, step, duration, pause, arrive]);

  const nodes = beam?.nodes ?? [];
  const cycle = (nodes.length - 2) * step + duration + pause;

  return (
    <>
      <span ref={anchor} hidden />
      {beam
        ? nodes.slice(1).map((to, i) => (
            <beam.Beam
              key={i}
              className="z-[1]"
              containerRef={containerRef}
              fromRef={nodes[i]}
              toRef={to}
              pathWidth={2}
              colorFrom="var(--show-lamp)"
              colorTo="var(--show-accent)"
              delay={i * step}
              duration={duration}
              repeatDelay={cycle - duration}
            />
          ))
        : null}
    </>
  );
}

export default FlowBeams;
