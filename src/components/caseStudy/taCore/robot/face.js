// T.A Core's face: two eyes and a mouth on the screen of his visor, drawn on a
// canvas. A face is a flat set of numbers, so any mood can melt into any other by
// moving each number toward its new value.

export const SCREEN = { width: 620, height: 360 };
// The faces below are written small; this fills the screen with them.
const SIZE = 1.32;

const REST = {
  // The eyes: their size, the distance of each from the middle, and their height on the screen.
  width: 64,
  height: 100,
  apart: 100,
  up: 26,
  left: 1, // how open each eye is, for a wink or a doubtful look
  right: 1,
  // Lids, as a share of the eye. `tilt` leans the upper ones: positive is angry, negative is sad.
  lid: 0,
  tilt: 0,
  cheek: 0, // the round lower lid of a smile
  // The mouth.
  mouth: 62,
  smile: 14,
  open: 0,
  skew: 0,
  wobble: 0,
  // Extras, from 0 (gone) to 1.
  heart: 0,
  spiral: 0,
  blush: 0,
  sweat: 0,
  sleep: 0,
};

export const FACES = {
  off: { ...REST, height: 0, width: 150, mouth: 0, smile: 0 },
  calm: { ...REST },
  happy: { ...REST, cheek: 0.36, height: 94, smile: 26, mouth: 80 },
  surprised: { ...REST, width: 74, height: 124, mouth: 24, smile: 0, open: 0.62 },
  annoyed: { ...REST, lid: 0.34, tilt: 0.34, height: 92, smile: -14, mouth: 54 },
  suspicious: { ...REST, lid: 0.34, tilt: 0.06, right: 0.52, smile: -3, mouth: 44, skew: 8 },
  smug: { ...REST, lid: 0.4, tilt: -0.05, smile: 18, mouth: 56, skew: 16 },
  sad: { ...REST, lid: 0.24, tilt: -0.36, height: 92, smile: -18, mouth: 52 },
  nervous: { ...REST, width: 54, height: 88, smile: 0, mouth: 72, wobble: 1, sweat: 1 },
  shy: { ...REST, cheek: 0.24, height: 78, up: 14, smile: 16, mouth: 38, blush: 1 },
  proud: { ...REST, cheek: 0.56, height: 96, up: 34, smile: 28, mouth: 74 },
  thinking: { ...REST, lid: 0.18, height: 90, up: 44, smile: 0, mouth: 32, skew: 10 },
  asleep: { ...REST, height: 9, width: 78, up: 8, smile: 4, mouth: 20, open: 0.2, sleep: 1 },
  dizzy: { ...REST, spiral: 1, smile: 0, mouth: 66, wobble: 1 },
  love: { ...REST, heart: 1, smile: 28, mouth: 78, blush: 0.6 },
};

const KEYS = Object.keys(REST);

/** Moves `face` toward the mood's numbers; `ease` is the share of the way to go (0 to 1). */
export function easeFace(face, mood, ease) {
  const goal = FACES[mood] ?? FACES.calm;
  for (const key of KEYS) face[key] += (goal[key] - face[key]) * ease;
  return face;
}

function heartPath(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(0, size * 0.62);
  ctx.bezierCurveTo(-size * 1.15, -size * 0.12, -size * 0.62, -size * 0.92, 0, -size * 0.34);
  ctx.bezierCurveTo(size * 0.62, -size * 0.92, size * 1.15, -size * 0.12, 0, size * 0.62);
  ctx.closePath();
}

function drawEye(ctx, face, side, { blink, time }) {
  const openness = side < 0 ? face.left : face.right;
  const plain = Math.max(0, 1 - face.heart - face.spiral);
  const height = Math.max(6, face.height * openness * (1 - blink * 0.94)) * plain;
  const { width } = face;

  if (plain > 0.02 && face.height > 1) {
    ctx.beginPath();
    ctx.roundRect(-width / 2, -height / 2, width, height, Math.min(width, height) / 2.1);
    ctx.fill();
    // The lids cut the eye instead of covering it, so the screen shows behind them.
    ctx.globalCompositeOperation = "destination-out";
    if (face.lid > 0.01) {
      ctx.save();
      ctx.translate(0, -height / 2 + height * face.lid);
      ctx.rotate(-side * face.tilt);
      ctx.fillRect(-width * 1.2, -height * 1.5, width * 2.4, height * 1.5);
      ctx.restore();
    }
    if (face.cheek > 0.01) {
      const deep = height * 0.62;
      ctx.beginPath();
      ctx.ellipse(0, height / 2 + deep - height * face.cheek, width * 0.86, deep, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  if (face.heart > 0.02) {
    ctx.save();
    ctx.scale(face.heart * (1 + Math.sin(time * 7) * 0.09), face.heart * (1 + Math.sin(time * 7) * 0.09));
    heartPath(ctx, 58);
    ctx.fill();
    ctx.restore();
  }
  if (face.spiral > 0.02) {
    ctx.save();
    ctx.rotate(time * 5 * side);
    ctx.beginPath();
    for (let step = 0; step <= 64; step += 1) {
      const angle = (step / 64) * Math.PI * 5;
      const radius = (step / 64) * 48 * face.spiral;
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.restore();
  }
}

function drawMouth(ctx, face, { talk, time }) {
  if (face.mouth < 2) return;
  const half = face.mouth / 2;
  // Talking opens and closes the mouth a few times a second.
  const open = Math.max(face.open, talk * (0.25 + 0.6 * Math.abs(Math.sin(time * 13) * Math.sin(time * 5.3))));
  ctx.lineWidth = 11;
  if (open > 0.06) {
    const tall = open * 46;
    ctx.beginPath();
    ctx.ellipse(face.skew * 0.6, face.smile * 0.35, half * (1 - open * 0.28), 6 + tall / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.ellipse(face.skew * 0.6, face.smile * 0.35, Math.max(1, half * (1 - open * 0.28) - 9), Math.max(0.5, tall / 2 - 4), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    return;
  }
  ctx.beginPath();
  for (let step = 0; step <= 24; step += 1) {
    const along = (step / 24) * 2 - 1;
    const bend = face.smile * (1 - along * along);
    const wave = face.wobble * Math.sin(along * 9 + time * 9) * 7;
    const lean = face.skew * along * 0.8;
    ctx.lineTo(along * half, bend + wave - lean);
  }
  ctx.stroke();
}

/**
 * Draws one frame. `look` is where he looks, each way from -1 to 1; `blink` is 0 to 1;
 * `talk` is 0 to 1; `layer` is a second canvas of the same size to draw on.
 */
export function drawFace(ctx, layer, face, { look, blink, talk, time, colour, warm }) {
  const { width, height } = SCREEN;
  const paint = layer.getContext("2d");
  paint.clearRect(0, 0, width, height);
  paint.fillStyle = colour;
  paint.strokeStyle = colour;
  paint.lineCap = "round";
  paint.lineJoin = "round";
  const x = width / 2 + look[0] * 40;
  const y = height / 2 + look[1] * 20;

  for (const side of [-1, 1]) {
    paint.save();
    paint.translate(x + side * face.apart * SIZE, y - face.up * SIZE);
    paint.scale(SIZE, SIZE);
    drawEye(paint, face, side, { blink, time });
    paint.restore();
  }
  paint.save();
  paint.translate(x + look[0] * 10, y + 74 * SIZE);
  paint.scale(SIZE, SIZE);
  drawMouth(paint, face, { talk, time });
  paint.restore();

  // Fine dark lines turn it into a screen.
  paint.globalCompositeOperation = "destination-out";
  paint.globalAlpha = 0.2;
  for (let line = 0; line < height; line += 6) paint.fillRect(0, line, width, 2);
  paint.globalAlpha = 1;
  paint.globalCompositeOperation = "source-over";

  ctx.clearRect(0, 0, width, height);
  if (face.blush > 0.02) {
    for (const side of [-1, 1]) {
      const cheekX = x + side * (face.apart + 58) * SIZE;
      const cheekY = y + 46 * SIZE;
      const glow = ctx.createRadialGradient(cheekX, cheekY, 0, cheekX, cheekY, 46);
      glow.addColorStop(0, warm);
      glow.addColorStop(1, "transparent");
      ctx.globalAlpha = face.blush * 0.75;
      ctx.fillStyle = glow;
      ctx.fillRect(cheekX - 46, cheekY - 46, 92, 92);
    }
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.shadowColor = colour;
  ctx.shadowBlur = 24;
  ctx.drawImage(layer, 0, 0);
  ctx.restore();

  if (face.sleep > 0.02) {
    ctx.fillStyle = colour;
    for (const start of [0, 0.34, 0.68]) {
      const rise = (time * 0.22 + start) % 1;
      ctx.globalAlpha = face.sleep * Math.sin(Math.PI * rise);
      ctx.font = `800 ${26 + rise * 44}px sans-serif`;
      ctx.fillText("z", width - 150 + rise * 70 + Math.sin(rise * 9) * 8, 170 - rise * 110);
    }
    ctx.globalAlpha = 1;
  }

  if (face.sweat > 0.02) {
    const drop = (time * 0.55) % 1;
    ctx.globalAlpha = face.sweat * Math.sin(Math.PI * drop);
    ctx.fillStyle = "#9bdcff";
    ctx.save();
    ctx.translate(width - 96, 46 + drop * 120);
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.bezierCurveTo(16, 0, 16, 18, 0, 18);
    ctx.bezierCurveTo(-16, 18, -16, 0, 0, -24);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
