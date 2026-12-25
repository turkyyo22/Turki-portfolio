import {
  AmbientLight,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PointLight,
  SphereGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { accentById, currentAccent } from "@/lib/accent";

// T.A Core's head and its lights, shared by the greeting (CoreBot3D.jsx) and his own
// case study (components/caseStudy/taCore/robot).

/** Builds the robot head. Returns the group plus the parts that animate. */
export function buildBot() {
  const geometries = [];
  const materials = [];
  // Remember everything we create so it can be disposed of on unmount.
  const track = (item, list) => {
    list.push(item);
    return item;
  };

  const shell = track(
    new MeshPhysicalMaterial({
      color: "#2b4166",
      metalness: 0.45,
      roughness: 0.32,
      clearcoat: 0.9,
      clearcoatRoughness: 0.2,
      emissive: "#0b2847",
      emissiveIntensity: 0.35,
    }),
    materials
  );
  const glass = track(new MeshPhysicalMaterial({ color: "#02050b", metalness: 0.3, roughness: 0.08, clearcoat: 1 }), materials);
  // The accent-coloured parts. Their colours are set by lightBot().paint(), from the picked accent.
  const accent = track(new MeshStandardMaterial({ metalness: 0.7, roughness: 0.3, emissiveIntensity: 0.35 }), materials);
  const glow = track(new MeshBasicMaterial(), materials);
  const tipGlow = track(new MeshBasicMaterial(), materials);

  const bot = new Group();
  const head = new Mesh(track(new RoundedBoxGeometry(1.7, 1.42, 1.25, 6, 0.42), geometries), shell);
  const visor = new Mesh(track(new RoundedBoxGeometry(1.32, 0.8, 0.22, 5, 0.1), geometries), glass);
  visor.position.set(0, 0.04, 0.56);

  const eyeGeometry = track(new CapsuleGeometry(0.085, 0.2, 6, 16), geometries);
  const leftEye = new Mesh(eyeGeometry, glow);
  const rightEye = new Mesh(eyeGeometry, glow);
  leftEye.position.set(-0.27, 0.1, 0.69);
  rightEye.position.set(0.27, 0.1, 0.69);

  const mouth = new Mesh(track(new CapsuleGeometry(0.03, 0.24, 4, 12), geometries), glow);
  mouth.rotation.z = Math.PI / 2;
  mouth.position.set(0, -0.2, 0.69);

  const earGeometry = track(new CylinderGeometry(0.17, 0.17, 0.16, 32), geometries);
  const leftEar = new Mesh(earGeometry, accent);
  const rightEar = new Mesh(earGeometry, accent);
  leftEar.rotation.z = Math.PI / 2;
  rightEar.rotation.z = Math.PI / 2;
  leftEar.position.set(-0.92, 0, 0);
  rightEar.position.set(0.92, 0, 0);

  const stem = new Mesh(track(new CylinderGeometry(0.03, 0.03, 0.34, 12), geometries), accent);
  stem.position.set(0, 0.86, 0);
  const tip = new Mesh(track(new SphereGeometry(0.1, 24, 16), geometries), tipGlow);
  tip.position.set(0, 1.07, 0);

  bot.add(head, visor, leftEye, rightEye, mouth, leftEar, rightEar, stem, tip);
  return { bot, eyes: [leftEye, rightEye], mouth, tip, metal: accent, glow, tipGlow, geometries, materials };
}

/**
 * Lights the robot: a white key light from the front, and accent-coloured rim lights
 * behind it so the head stands out from the dark page. `paint()` gives the lights and
 * the accent parts the site's accent colour; call it again when the visitor picks another.
 */
export function lightBot(scene, { metal, glow, tipGlow }) {
  const ambient = new AmbientLight(undefined, 1.1);
  const key = new DirectionalLight("#ffffff", 3);
  key.position.set(2, 3, 4);
  const rimLeft = new PointLight(undefined, 45, 0, 2);
  rimLeft.position.set(-2.4, 1.8, -1.2);
  const rimRight = new PointLight(undefined, 35, 0, 2);
  rimRight.position.set(2.4, 1.6, -1.6);
  const fill = new PointLight(undefined, 30, 0, 2);
  fill.position.set(2.6, -1.4, 1.2);
  const eyeLight = new PointLight(undefined, 2.5, 3, 2);
  eyeLight.position.set(0, 0.05, 1.3);
  scene.add(ambient, key, rimLeft, rimRight, fill, eyeLight);

  const tipColor = new Color();
  const paint = () => {
    const colors = accentById(currentAccent());
    ambient.color.set(colors.ambient);
    for (const light of [rimLeft, rimRight, eyeLight]) light.color.set(colors.primary);
    fill.color.set(colors.secondary);
    metal.color.set(colors.metal);
    metal.emissive.set(colors.primary);
    glow.color.set(colors.glow);
    tipColor.set(colors.primary);
    tipGlow.color.copy(tipColor);
    return colors;
  };
  paint();
  return { paint, tipColor, eyeLight };
}
