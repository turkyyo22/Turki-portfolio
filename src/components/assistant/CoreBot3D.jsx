"use client";

import { useEffect, useRef } from "react";
import { ACESFilmicToneMapping, Color, PerspectiveCamera, Scene, WebGLRenderer } from "three";

import { onAccentChange } from "@/lib/accent";
import { buildBot, lightBot } from "./robotParts";

const BLINK_EVERY_S = 3.6;
const BLINK_LENGTH_S = 0.14;

/**
 * The T.A Core robot, rendered with three.js. It floats, blinks, looks toward
 * the speech bubble and the cursor, and moves its mouth while `speaking`.
 * With `still`, it renders a single frame (used for reduced motion).
 * Calls `onUnsupported` when WebGL is unavailable so the caller can fall back.
 */
export default function CoreBot3D({ size = 120, speaking = false, still = false, onUnsupported }) {
  const hostRef = useRef(null);
  const speakingRef = useRef(speaking);

  useEffect(() => {
    speakingRef.current = speaking;
  }, [speaking]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      onUnsupported?.();
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.toneMapping = ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0.15, 6.4);

    const { bot, eyes, mouth, tip, metal, glow, tipGlow, geometries, materials } = buildBot();
    scene.add(bot);
    const { paint, tipColor } = lightBot(scene, { metal, glow, tipGlow });
    const white = new Color("#ffffff");
    const stopRepainting = onAccentChange(() => {
      paint();
      if (still) renderer.render(scene, camera);
    });

    // Resting pose: turned slightly toward the speech bubble on its right.
    const base = { x: -0.06, y: 0.32 };
    bot.rotation.set(base.x, base.y, 0);

    if (still) {
      renderer.render(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (event) => {
      pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const startedAt = performance.now();
    let talk = 0;
    let frame = 0;
    const renderFrame = (now) => {
      const time = (now - startedAt) / 1000;
      talk += ((speakingRef.current ? 1 : 0) - talk) * 0.12;

      // Float, sway, and turn a little toward the cursor.
      bot.position.y = Math.sin(time * 1.5) * 0.07;
      const targetY = base.y + pointerX * 0.35 + Math.sin(time * 0.7) * 0.06;
      const targetX = base.x + pointerY * 0.2 + Math.sin(time * 0.9) * 0.04;
      bot.rotation.y += (targetY - bot.rotation.y) * 0.06;
      bot.rotation.x += (targetX - bot.rotation.x) * 0.06;
      // A little "hello" head tilt as it appears.
      const hello = Math.max(0, 1 - time / 1.4);
      bot.rotation.z = Math.sin(time * 9) * 0.14 * hello;

      const blinking = time % BLINK_EVERY_S < BLINK_LENGTH_S;
      for (const eye of eyes) eye.scale.y = blinking ? 0.15 : 1;

      const mouthOpen = talk * Math.abs(Math.sin(time * 16));
      mouth.scale.set(1 - mouthOpen * 0.35, 1 + mouthOpen * 2.2, 1);

      const pulse = 0.5 + 0.5 * Math.sin(time * (3 + talk * 6));
      tip.scale.setScalar(1 + pulse * 0.25);
      // The antenna tip pulses between the accent and a lighter shade of it.
      tipGlow.color.copy(tipColor).lerp(white, 0.3 * pulse);

      renderer.render(scene, camera);
      frame = requestAnimationFrame(renderFrame);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame && !still) {
        frame = requestAnimationFrame(renderFrame);
      }
    };

    if (!still) {
      frame = requestAnimationFrame(renderFrame);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("visibilitychange", onVisibilityChange);
    }

    return () => {
      cancelAnimationFrame(frame);
      stopRepainting();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [size, still, onUnsupported]);

  return <div ref={hostRef} aria-hidden="true" style={{ width: size, height: size }} />;
}
