import { CapsuleGeometry, Group, Mesh } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Two floating hands with three fingers and a thumb. A pose places both of them for a
// robot whose guest is on his left (our right); `side` mirrors it for the other way.

const FINGERS = [-0.105, 0, 0.105];

// Each hand: where it floats, how it is turned, and how far the fingers fold (0 to 1).
// `index` folds the first finger on its own, so he can point.
const REST = {
  near: { at: [1.3, -1.02, 0.35], turn: [0.15, -0.25, -0.18], fold: 0.35, index: 0.35 },
  far: { at: [-1.3, -1.02, 0.35], turn: [0.15, 0.25, 0.18], fold: 0.35, index: 0.35 },
};

export const POSES = {
  rest: REST,
  wave: { ...REST, near: { at: [1.42, 0.12, 0.45], turn: [0, -0.1, -0.2], fold: 0, index: 0, wag: 0.42 } },
  open: {
    near: { at: [1.48, -0.5, 0.5], turn: [-0.5, -0.3, -0.75], fold: 0.1, index: 0.1 },
    far: { at: [-1.48, -0.5, 0.5], turn: [-0.5, 0.3, 0.75], fold: 0.1, index: 0.1 },
  },
  cheer: {
    near: { at: [1.28, 0.62, 0.35], turn: [0, 0, -0.3], fold: 0.05, index: 0.05, bounce: 0.1 },
    far: { at: [-1.28, 0.62, 0.35], turn: [0, 0, 0.3], fold: 0.05, index: 0.05, bounce: 0.1 },
  },
  stop: { ...REST, near: { at: [1.12, -0.45, 1.05], turn: [-0.15, -0.2, -0.08], fold: 0, index: 0 } },
  point: { ...REST, near: { at: [1.42, -0.5, 0.55], turn: [0.1, 0, -1.35], fold: 1, index: 0, reach: 0.09 } },
  think: { ...REST, far: { at: [-0.5, -0.86, 0.95], turn: [-0.2, 0.2, -0.35], fold: 0.85, index: 0.1 } },
  shush: { ...REST, near: { at: [0.1, -0.62, 1.12], turn: [0, 0, 0.06], fold: 1, index: 0 } },
  hide: {
    near: { at: [0.36, -0.02, 1.08], turn: [0, 0, 0.16], fold: 0, index: 0 },
    far: { at: [-0.36, -0.02, 1.08], turn: [0, 0, -0.16], fold: 0, index: 0 },
  },
  fidget: {
    near: { at: [0.27, -0.98, 0.95], turn: [0.1, 0, 0.7], fold: 0.7, index: 0.5, bounce: 0.035 },
    far: { at: [-0.27, -0.98, 0.95], turn: [0.1, 0, -0.7], fold: 0.7, index: 0.5, bounce: -0.035 },
  },
};

function buildHand(shell, accent, track) {
  const hand = new Group();
  hand.add(new Mesh(track(new RoundedBoxGeometry(0.4, 0.38, 0.17, 5, 0.075)), shell));
  const cuff = new Mesh(track(new RoundedBoxGeometry(0.32, 0.09, 0.2, 4, 0.04)), accent);
  cuff.position.y = -0.22;
  hand.add(cuff);

  const fingerGeometry = track(new CapsuleGeometry(0.052, 0.13, 5, 12));
  const fingers = FINGERS.map((x) => {
    const joint = new Group();
    joint.position.set(x * 1.18, 0.17, 0);
    const finger = new Mesh(fingerGeometry, shell);
    finger.position.y = 0.1;
    joint.add(finger);
    hand.add(joint);
    return joint;
  });
  const thumb = new Mesh(fingerGeometry, shell);
  hand.add(thumb);
  hand.scale.setScalar(1.12);
  return { hand, fingers, thumb };
}

/** Both hands, resting at his sides. `update` moves them toward a pose. */
export function buildHands({ shell, accent, track }) {
  const group = new Group();
  const hands = [
    { name: "near", sign: 1 },
    { name: "far", sign: -1 },
  ].map(({ name, sign }) => {
    const parts = buildHand(shell, accent, track);
    // The thumbs point at each other, as on a real pair.
    parts.thumb.position.set(-sign * 0.24, -0.02, 0);
    parts.thumb.rotation.z = sign * 0.75;
    group.add(parts.hand);
    const start = REST[name];
    parts.hand.position.set(...start.at);
    parts.hand.rotation.set(...start.turn);
    return { ...parts, name, sign, fold: start.fold, index: start.index };
  });

  /** `side` is 1 when what he shows is on our right, -1 when it is on our left. */
  const update = ({ pose, side, ease, time }) => {
    const wanted = POSES[pose] ?? POSES.rest;
    for (const part of hands) {
      // Mirrored, the right hand plays the left one's part.
      const { at, turn, fold, index, wag = 0, bounce = 0, reach = 0 } = side > 0 ? wanted[part.name] : wanted[part.name === "near" ? "far" : "near"];
      const float = Math.sin(time * 1.9 + part.sign) * 0.035;
      const goal = [
        at[0] * side + reach * side * Math.sin(time * 6),
        at[1] + float + bounce * Math.sin(time * 11),
        at[2],
      ];
      const { position, rotation } = part.hand;
      position.x += (goal[0] - position.x) * ease;
      position.y += (goal[1] - position.y) * ease;
      position.z += (goal[2] - position.z) * ease;
      rotation.x += (turn[0] - rotation.x) * ease;
      rotation.y += (turn[1] * side - rotation.y) * ease;
      rotation.z += ((turn[2] + wag * Math.sin(time * 9)) * side - rotation.z) * ease;
      part.fold += (fold - part.fold) * ease;
      part.index += (index - part.index) * ease;
      // The first finger is the one beside the thumb.
      const first = part.sign > 0 ? 0 : 2;
      part.fingers.forEach((joint, number) => {
        joint.rotation.x = (number === first ? part.index : part.fold) * 2.1;
      });
    }
  };

  return { group, update };
}
