"use client";

import { useEffect, useState } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

import { ACCENTS } from "@/lib/accent";
import { useAccent } from "@/lib/useAccent";

// The provider requires a stable init function, so it lives at module level.
async function initEngine(engine) {
  await loadSlim(engine);
}

/**
 * The original network design: faint white and coloured dots that drift slowly,
 * link up when they are close, and reach for the cursor ("grab").
 * `strength` makes all of it easier to see, for pages that are not as dark.
 */
export const networkOptions = (color, strength = 1) => ({
  fullScreen: { enable: true, zIndex: -1 },
  background: { color: { value: "transparent" } },
  fpsLimit: 60,
  pauseOnBlur: true,
  detectRetina: true,
  interactivity: {
    events: { onHover: { enable: true, mode: "grab" } },
    modes: { grab: { distance: 150, links: { opacity: 0.4 * strength } } },
  },
  particles: {
    // 40 dots for every 800 × 1080 px of screen: the same density as the original design.
    number: { value: 40, density: { enable: true, width: 800, height: 1080 } },
    paint: { fill: { enable: true, color: { value: ["#ffffff", color] }, opacity: 0.3 * strength } },
    links: { enable: true, color, distance: 150, opacity: 0.15 * strength, width: 1 },
    move: { enable: true, speed: 0.6, direction: "none", outModes: { default: "bounce" } },
    shape: { type: "circle" },
    size: { value: { min: 1, max: 2 } },
  },
});

// One fixed options object per accent colour: the network is rebuilt only when
// the options object changes, which is when the visitor picks another colour.
const OPTIONS = Object.fromEntries(ACCENTS.map((accent) => [accent.id, networkOptions(accent.primary)]));

/** The public pages' network, in the accent colour the visitor picked. */
export default function NetworkBackground() {
  return <Network options={OPTIONS[useAccent()]} />;
}

/**
 * The interactive network of dots behind a page. It is shown to everyone,
 * including those whose system asks for reduced motion: the dots are faint and
 * slow, and the movement that stands out follows the visitor's own cursor.
 * `options` must keep its identity: a new object rebuilds the network.
 */
export function Network({ options }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Start once the browser is idle, so the background never delays the content.
    const start = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 600);
    return () => window.clearTimeout(id);
  }, []);

  // The library adds its canvas to the page first and pins it behind the content a
  // moment later. This layer is out of the page's flow from the start, so the canvas
  // never pushes the content down, even in a browser where the network can't start.
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[-1]">
      {ready && (
        <ParticlesProvider init={initEngine}>
          <Particles id="tsparticles" options={options} />
        </ParticlesProvider>
      )}
    </div>
  );
}
