const REACH_PX = 300;

const clampUnit = (value) => Math.max(-1, Math.min(1, value));

/**
 * Points a robot at the cursor: sets `--look-x` and `--look-y` (each -1 to 1) on
 * `element`, for its `--bot-look-x` and `--bot-look-y` to use (see CoreBot.jsx).
 * The eyes turn fully toward a cursor 300px away or more. Touch is ignored.
 */
export function lookAtCursor(element, event) {
  if (!element || event.pointerType === "touch") return;
  const box = element.getBoundingClientRect();
  element.style.setProperty("--look-x", clampUnit((event.clientX - (box.left + box.width / 2)) / REACH_PX).toFixed(2));
  element.style.setProperty("--look-y", clampUnit((event.clientY - (box.top + box.height / 2)) / REACH_PX).toFixed(2));
}
