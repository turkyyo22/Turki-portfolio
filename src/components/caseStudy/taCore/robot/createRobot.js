import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Color,
  CylinderGeometry,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  TorusGeometry,
  WebGLRenderer,
} from "three";

import { buildBot, lightBot } from "@/components/assistant/robotParts";
import { onAccentChange } from "@/lib/accent";
import { FACES, SCREEN, drawFace, easeFace } from "./face";
import { buildHands } from "./hands";

const BLINK_S = 0.16;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
/** The share of the way to go in `dt` seconds; higher rates arrive sooner. The same at any frame rate. */
const easing = (rate, dt) => 1 - Math.exp(-rate * dt);
const bump = (t) => Math.sin(Math.PI * t);

/** Quick moves of the whole robot. Each returns what to add to his pose at `t` (0 to 1) of `length` seconds. */
const ACTS = {
  startle: { length: 0.55, move: (t) => ({ y: bump(Math.min(1, t * 1.6)) * 0.34, rx: -bump(t) * 0.26, size: bump(t) * 0.05 }) },
  shake: { length: 0.75, move: (t) => ({ ry: Math.sin(t * Math.PI * 6) * 0.36 * (1 - t) }) },
  nod: { length: 0.8, move: (t) => ({ rx: Math.abs(Math.sin(t * Math.PI * 2)) * 0.32 * (1 - t * 0.4) }) },
  bob: { length: 1.1, move: (t) => ({ y: Math.abs(Math.sin(t * Math.PI * 3)) * 0.2 * (1 - t), rz: Math.sin(t * Math.PI * 6) * 0.1 * (1 - t) }) },
  sway: { length: 2.4, move: (t) => ({ rz: Math.sin(t * Math.PI * 5) * 0.34 * (1 - t), ry: Math.cos(t * Math.PI * 5) * 0.4 * (1 - t) }) },
  spin: { length: 0.9, move: (t) => ({ ry: (1 - (1 - t) ** 3) * Math.PI * 2, y: bump(t) * 0.2 }) },
  hello: { length: 1.2, move: (t) => ({ rz: Math.sin(t * Math.PI * 4) * 0.16 * (1 - t) }) },
};

/** The thruster's flame: a soft drop of light, white where it leaves him. Coloured by its material. */
function flameTexture() {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width: 96, height: 192 });
  const ctx = canvas.getContext("2d");
  for (const [reach, strength] of [[1, 0.5], [0.62, 0.9]]) {
    const light = ctx.createRadialGradient(48, 34, 0, 48, 34, 46 * reach);
    light.addColorStop(0, `rgba(255, 255, 255, ${strength})`);
    light.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.save();
    ctx.translate(0, 34);
    ctx.scale(1, 3.2 * reach);
    ctx.translate(0, -34);
    ctx.fillStyle = light;
    ctx.fillRect(0, 34, 96, 158);
    ctx.restore();
  }
  return new CanvasTexture(canvas);
}

function buildGlasses(track) {
  const frame = track(new MeshStandardMaterial({ color: "#f2c94c", metalness: 0.75, roughness: 0.25, emissive: "#5a4310", emissiveIntensity: 0.5 }));
  const glasses = new Group();
  const ring = track(new TorusGeometry(0.225, 0.026, 12, 40));
  for (const x of [-0.265, 0.265]) {
    const lens = new Mesh(ring, frame);
    lens.position.x = x;
    glasses.add(lens);
  }
  const bridge = new Mesh(track(new CylinderGeometry(0.022, 0.022, 0.09, 10)), frame);
  bridge.rotation.z = Math.PI / 2;
  glasses.add(bridge);
  for (const x of [-0.62, 0.62]) {
    const arm = new Mesh(track(new CylinderGeometry(0.018, 0.018, 0.27, 10)), frame);
    arm.rotation.z = Math.PI / 2;
    arm.position.x = x;
    glasses.add(arm);
  }
  glasses.position.set(0, 0.1, 0.73);
  return glasses;
}

/**
 * T.A Core for his own page: the greeting's robot with a face that shows moods, two
 * hands, a small thruster and a pair of glasses. Draws into its own canvas (`element`).
 *
 * `aim` is called each frame and says where to look: [x, y], each from -1 to 1, or null
 * to look around on his own. Throws when the browser has no WebGL.
 */
export function createRobot({ aim }) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, -0.1, 7.05);

  const parts = buildBot();
  const { bot, eyes, mouth, tip, metal, glow, tipGlow, geometries, materials } = parts;
  const track = (item) => {
    (item.isMaterial ? materials : geometries).push(item);
    return item;
  };
  scene.add(bot);
  const lights = lightBot(scene, { metal, glow, tipGlow });
  // This one lights the greeting's plain visor; here it would leave a spot on the screen.
  lights.eyeLight.visible = false;

  // His plain eyes and mouth make way for a screen that can show any face.
  for (const part of [...eyes, mouth]) part.visible = false;
  const canvas = document.createElement("canvas");
  const layer = document.createElement("canvas");
  for (const sheet of [canvas, layer]) Object.assign(sheet, SCREEN);
  const ctx = canvas.getContext("2d");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  const screen = new Mesh(
    track(new PlaneGeometry(1.24, 0.72)),
    track(new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }))
  );
  screen.position.set(0, 0.04, 0.682);
  bot.add(screen);

  const glasses = buildGlasses(track);
  glasses.scale.setScalar(0.001);
  bot.add(glasses);

  // A small thruster keeps him in the air, as in the 3D city.
  const base = new Mesh(track(new CylinderGeometry(0.3, 0.2, 0.18, 24)), metal);
  base.position.y = -0.78;
  const flameMap = flameTexture();
  const flameLook = track(new MeshBasicMaterial({ map: flameMap, transparent: true, depthWrite: false, toneMapped: false }));
  // Hung from its top edge, so it grows downward.
  const flame = new Mesh(track(new PlaneGeometry(0.62, 1.1).translate(0, -0.55, 0)), flameLook);
  flame.position.set(0, -0.68, 0);
  bot.add(flame, base);

  const hands = buildHands({ shell: bot.children[0].material, accent: metal, track });
  scene.add(hands.group);

  const white = new Color("#ffffff");
  let colours;
  const paint = () => {
    colours = lights.paint();
    flameLook.color.set(colours.glow);
  };
  paint();
  const stopRepainting = onAccentChange(paint);

  const face = { ...FACES.off };
  const state = { mood: "off", hands: "rest", side: 1, talking: false, glasses: false, thrust: 0 };
  const eyesAt = [0, 0];
  let act = null;
  let talk = 0;
  let nextBlink = 2;
  let blinkAt = -1;
  let running = false;
  let frame = 0;
  let last = 0;
  let time = 0;

  const draw = (now) => {
    if (!running) return;
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    const asleep = state.mood === "asleep" || state.mood === "off";

    // Where he looks. The eyes get there first and the head follows.
    const wanted = (!asleep && aim()) || [Math.sin(time * 0.7) * 0.22, Math.sin(time * 0.9) * 0.12];
    for (const axis of [0, 1]) eyesAt[axis] += (clamp(wanted[axis], -1, 1) - eyesAt[axis]) * easing(11, dt);

    let extra = {};
    if (act) {
      const t = (time - act.from) / act.length;
      if (t >= 1) act = null;
      else extra = act.move(t);
    }
    talk += ((state.talking ? 1 : 0) - talk) * easing(12, dt);
    state.thrust *= 1 - easing(2.2, dt);

    const droop = state.mood === "asleep" ? 0.2 : 0;
    const swing = easing(5, dt);
    state.turnX = (state.turnX ?? 0) + (eyesAt[1] * 0.3 + droop - (state.turnX ?? 0)) * swing;
    state.turnY = (state.turnY ?? 0) + (eyesAt[0] * 0.62 - (state.turnY ?? 0)) * swing;
    const breath = state.mood === "asleep" ? Math.sin(time * 1.1) * 0.06 : Math.sin(time * 1.6) * 0.06;
    bot.position.y = breath + 0.02 + (extra.y ?? 0) - droop * 0.5;
    bot.rotation.set(state.turnX + (extra.rx ?? 0) + Math.sin(time * 14) * talk * 0.012, state.turnY + (extra.ry ?? 0), Math.sin(time * 0.8) * 0.02 + droop * 0.6 + (extra.rz ?? 0));
    bot.scale.setScalar(1 + (extra.size ?? 0));

    // Blinks at uneven moments, as people do.
    if (time > nextBlink) {
      blinkAt = time;
      nextBlink = time + 1.8 + Math.random() * 3.4;
    }
    const blinkT = (time - blinkAt) / BLINK_S;
    const blink = !asleep && blinkT >= 0 && blinkT < 1 ? bump(blinkT) : 0;
    easeFace(face, state.mood, easing(12, dt));
    drawFace(ctx, layer, face, { look: eyesAt, blink, talk, time, colour: colours.glow, warm: "#ff7aa8" });
    texture.needsUpdate = true;

    hands.update({ pose: state.hands, side: state.side, ease: easing(9, dt), time });
    hands.group.position.y = bot.position.y * 0.6;

    const wear = state.glasses ? 1 : 0.001;
    glasses.scale.setScalar(glasses.scale.x + (wear - glasses.scale.x) * easing(8, dt));
    glasses.visible = glasses.scale.x > 0.02;
    // They sit on the eyes, which move about the screen.
    glasses.position.x = eyesAt[0] * 0.08;
    glasses.position.y = 0.1 - eyesAt[1] * 0.04;

    const pulse = 0.5 + 0.5 * Math.sin(time * (3 + talk * 6));
    tip.scale.setScalar(1 + pulse * 0.25);
    tipGlow.color.copy(lights.tipColor).lerp(white, 0.3 * pulse);
    const flicker = 0.86 + Math.sin(time * 31) * 0.08 + Math.sin(time * 17) * 0.06;
    const power = (asleep ? 0.45 : 0.8) * flicker + state.thrust;
    flame.scale.set(0.9 + flicker * 0.1, power, 1);

    renderer.render(scene, camera);
  };

  return {
    element: renderer.domElement,
    resize: (size) => renderer.setSize(size, size),
    set: (changes) => Object.assign(state, changes),
    act: (name) => {
      if (ACTS[name]) act = { ...ACTS[name], from: time };
    },
    /** A burst of the thruster, for a flight to another part of the page. */
    boost: () => {
      state.thrust = 1.3;
    },
    start: () => {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    },
    stop: () => {
      running = false;
      cancelAnimationFrame(frame);
    },
    dispose: () => {
      running = false;
      cancelAnimationFrame(frame);
      stopRepainting();
      texture.dispose();
      flameMap.dispose();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
