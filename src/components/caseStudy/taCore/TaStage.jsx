"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

import CoreBot from "@/components/assistant/CoreBot";
import { onAccentChange } from "@/lib/accent";
import { createReactions, readingTime } from "@/lib/caseStudies/taCore";

const StageContext = createContext(null);

const SLEEP_AFTER_MS = 24_000;
// Passing this many screens, by hand, within this time startles him.
const FAST_SCREENS = 2.4;
const FAST_WITHIN_MS = 700;
const AWAY_AT_LEAST_S = 4;
// How long his eyes stay on the cursor after it stops.
const WATCH_MS = 3500;
const FLIGHT = { type: "spring", stiffness: 95, damping: 17, mass: 0.9 };

/** The seat nearest the middle of the screen, among those in view. */
function nearestSeat(seats) {
  const middle = window.innerHeight / 2;
  let best = null;
  for (const [id, seat] of seats) {
    const box = seat.element.getBoundingClientRect();
    if (box.bottom < 40 || box.top > window.innerHeight - 40 || box.width === 0) continue;
    const distance = Math.abs(box.top + box.height / 2 - middle);
    if (!best || distance < best.distance) best = { id, distance };
  }
  return best?.id ?? null;
}

/**
 * The page's one robot and his wits. Each section has a seat for him (TaSeat). As the page
 * scrolls he flies to the seat in view, says its line, and reacts to what the visitor does:
 * pokes, fast scrolling, silence, a new colour. Every line he says is ready-made; nothing
 * here calls the AI.
 */
export default function TaStage({ copy, children }) {
  const seats = useRef(new Map());
  const robot = useRef(null);
  const host = useRef(null);
  const [active, setActive] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | flat (no WebGL)
  const [reaction, setReaction] = useState(null);
  const reduced = useReducedMotion();

  const latest = useRef({});
  useLayoutEffect(() => {
    latest.current = { active, reaction, reduced };
  });

  // --- What he does about it ---
  const wits = useRef(null);
  const react = useCallback(
    (event, values) => {
      wits.current ??= createReactions({ lines: copy.lines });
      const next = wits.current.react(event, values);
      if (next) setReaction({ ...next, at: performance.now() });
    },
    [copy.lines]
  );
  const poke = useCallback(() => react("poke"), [react]);

  // A reaction passes; sleep lasts until something moves.
  useEffect(() => {
    if (!reaction || reaction.kind === "sleep") return undefined;
    const id = window.setTimeout(() => setReaction((current) => (current === reaction ? null : current)), readingTime(reaction.text));
    return () => window.clearTimeout(id);
  }, [reaction]);

  // --- The robot himself: downloaded once the page is up ---
  useEffect(() => {
    let alive = true;
    let pointer = null;
    let seenAt = 0;
    const onMove = (event) => {
      pointer = [event.clientX, event.clientY];
      seenAt = performance.now();
    };
    const aim = () => {
      const element = robot.current?.element;
      if (!element) return null;
      const box = element.getBoundingClientRect();
      const seat = seats.current.get(latest.current.active);
      const shown = seat?.look?.();
      const target = pointer && performance.now() - seenAt < WATCH_MS ? pointer : shown && [shown.left + shown.width / 2, shown.top + shown.height / 2];
      if (!target) return null;
      const reach = Math.max(260, window.innerWidth * 0.32);
      return [(target[0] - box.left - box.width / 2) / reach, (target[1] - box.top - box.height * 0.45) / reach];
    };

    import("./robot/createRobot")
      .then(({ createRobot }) => {
        if (!alive) return;
        const made = createRobot({ aim });
        made.element.setAttribute("aria-hidden", "true");
        made.element.className = "block h-full w-full";
        robot.current = made;
        setStatus("ready");
      })
      .catch(() => alive && setStatus("flat"));

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    return () => {
      alive = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      robot.current?.dispose();
      robot.current = null;
      host.current?.remove();
      host.current = null;
    };
  }, []);

  // --- Which seat he is in ---
  useEffect(() => {
    let frame = 0;
    const choose = () => {
      frame = 0;
      // With no seat in view he stays where he is, out of sight.
      const id = nearestSeat(seats.current);
      if (id) setActive(id);
    };
    const later = () => {
      frame ||= requestAnimationFrame(choose);
    };
    choose();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
    };
  }, []);

  // Moves the robot's canvas into the seat, then plays the way there. Living inside the
  // seat, he scrolls with the page and never lags behind it.
  useLayoutEffect(() => {
    const seat = seats.current.get(active);
    if (status !== "ready" || !seat) return undefined;
    const { element } = seat;
    let box = host.current;
    const first = !box;
    if (first) {
      box = document.createElement("button");
      box.type = "button";
      box.className = "absolute inset-0 z-20 cursor-pointer rounded-[2rem] outline-offset-4 will-change-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan";
      box.append(robot.current.element);
      host.current = box;
    }
    const from = first ? null : box.getBoundingClientRect();
    const hadFocus = document.activeElement === box;
    box.style.transform = "";
    element.append(box);
    if (hadFocus) box.focus({ preventScroll: true });
    const to = element.getBoundingClientRect();
    robot.current.resize(Math.round(to.width));

    const flying = from && from.width > 0 && !latest.current.reduced;
    let flight;
    if (flying) {
      // Long jumps start just off screen, so he is always seen arriving.
      const far = window.innerHeight * 0.9;
      const dx = from.left + from.width / 2 - to.left - to.width / 2;
      const dy = Math.min(far, Math.max(-far, from.top + from.height / 2 - to.top - to.height / 2));
      const scale = from.width / to.width;
      robot.current.boost();
      flight = animate(1, 0, {
        ...FLIGHT,
        onUpdate: (left) => {
          box.style.transform = `translate(${dx * left}px, ${dy * left}px) scale(${1 + (scale - 1) * left})`;
        },
        onComplete: () => {
          box.style.transform = "";
        },
      });
    } else {
      flight = animate(box, { opacity: [0, 1] }, { duration: 0.5 });
    }

    // The seat's size follows the window.
    const observer = new ResizeObserver(() => {
      if (element.clientWidth > 0) robot.current?.resize(element.clientWidth);
    });
    observer.observe(element);
    return () => {
      flight.stop();
      box.style.opacity = "";
      observer.disconnect();
    };
  }, [active, status]);

  useEffect(() => {
    const box = host.current;
    if (!box) return undefined;
    box.setAttribute("aria-label", copy.poke);
    box.addEventListener("click", poke);
    return () => box.removeEventListener("click", poke);
  }, [copy.poke, poke, status, active]);

  // He only draws while he can be seen.
  useEffect(() => {
    const element = seats.current.get(active)?.element;
    if (status !== "ready" || !element) return undefined;
    let inView = true;
    const update = () => (inView && !document.hidden ? robot.current?.start() : robot.current?.stop());
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }, { rootMargin: "120px" });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [active, status]);

  // --- What the visitor does ---
  useEffect(() => {
    let lastMove = performance.now();
    let byHand = 0;
    let trail = []; // where the page was during the last moments
    let leftAt = 0;

    const stir = () => {
      lastMove = performance.now();
      if (latest.current.reaction?.kind === "sleep") react("wake");
    };
    const onHand = () => {
      byHand = performance.now();
      stir();
    };
    const onScroll = () => {
      const now = performance.now();
      // A jump from the page's own links is not the visitor hurrying.
      if (now - byHand > 500) {
        trail = [];
        return;
      }
      trail = [...trail.filter(({ at }) => now - at < FAST_WITHIN_MS), { y: window.scrollY, at: now }];
      if (Math.abs(window.scrollY - trail[0].y) > window.innerHeight * FAST_SCREENS) {
        trail = [];
        react("fast");
      }
    };
    const onCopy = () => react("copy");
    const onLeave = (event) => {
      if (event.clientY <= 0 && !event.relatedTarget) react("leave");
    };
    const onHide = () => {
      if (document.hidden) {
        leftAt = performance.now();
        return;
      }
      const seconds = Math.round((performance.now() - leftAt) / 1000);
      if (leftAt && seconds >= AWAY_AT_LEAST_S) react("back", { seconds });
      lastMove = performance.now();
    };
    const drowsy = window.setInterval(() => {
      const { active: id, reaction: now } = latest.current;
      if (now || document.hidden || seats.current.get(id)?.busy) return;
      if (performance.now() - lastMove > SLEEP_AFTER_MS) react("sleep");
    }, 1000);

    window.addEventListener("pointermove", stir, { passive: true });
    window.addEventListener("pointerdown", stir, { passive: true });
    window.addEventListener("keydown", onHand);
    window.addEventListener("wheel", onHand, { passive: true });
    window.addEventListener("touchmove", onHand, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("copy", onCopy);
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.addEventListener("visibilitychange", onHide);
    const stopAccent = onAccentChange(() => react("accent"));
    return () => {
      window.clearInterval(drowsy);
      window.removeEventListener("pointermove", stir);
      window.removeEventListener("pointerdown", stir);
      window.removeEventListener("keydown", onHand);
      window.removeEventListener("wheel", onHand);
      window.removeEventListener("touchmove", onHand);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("copy", onCopy);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", onHide);
      stopAccent();
    };
  }, [react]);

  const register = useCallback((id, seat) => {
    seats.current.set(id, seat);
    return () => seats.current.delete(id);
  }, []);

  const value = useMemo(
    () => ({ copy, active, status, reaction, react, poke, register, robot }),
    [copy, active, status, reaction, react, poke, register]
  );
  return <StageContext.Provider value={value}>{children}</StageContext.Provider>;
}

export const useStage = () => useContext(StageContext);

/**
 * A place for T.A in the page. `base` is how he is there when nothing else is going on:
 * { mood, hands, act, glasses, busy }. `look` returns the element he looks at while the
 * cursor rests. Give the seat a square size with `className`.
 */
export function TaSeat({ id, base, side = 1, look, className = "" }) {
  const { active, status, reaction, register, robot, poke, copy } = useStage();
  const ref = useRef(null);
  const here = active === id;
  const { mood = "calm", hands = "rest", act, glasses = false, busy = false } = base;
  const shown = here && reaction ? reaction : { mood, hands, act };
  const lookRef = useRef(look);

  useLayoutEffect(() => {
    lookRef.current = look;
  });
  useLayoutEffect(() => register(id, { element: ref.current, busy, look: () => lookRef.current?.()?.getBoundingClientRect() }), [id, busy, register]);

  useEffect(() => {
    if (here && status === "ready") robot.current?.set({ mood: shown.mood, hands: shown.hands, side, glasses });
  }, [here, status, robot, shown.mood, shown.hands, side, glasses]);
  useEffect(() => {
    if (here && status === "ready" && shown.act) robot.current?.act(shown.act);
  }, [here, status, robot, shown.act, reaction?.at]);

  return (
    <div ref={ref} className={`relative aspect-square ${className}`}>
      {/* Before the 3D robot is downloaded, and in browsers without WebGL, his picture sits in. */}
      {here && status !== "ready" && (
        <button type="button" onClick={poke} aria-label={copy.poke} className="absolute inset-0 grid place-items-center">
          <CoreBot size="62%" floating className={status === "loading" ? "animate-pulse opacity-60" : ""} />
        </button>
      )}
    </div>
  );
}

const WORD_MS = 85;

/** Shows a line word by word while his mouth moves. Whole words, so Arabic letters stay joined. */
function Spoken({ text, robot }) {
  const words = text.split(" ");
  const [count, setCount] = useState(0);

  useEffect(() => {
    let said = 0;
    const speak = (talking) => robot.current?.set({ talking });
    speak(true);
    const id = window.setInterval(() => {
      said += 1;
      setCount(said);
      if (said < words.length) return;
      window.clearInterval(id);
      speak(false);
    }, WORD_MS);
    return () => {
      window.clearInterval(id);
      speak(false);
    };
  }, [words.length, robot]);

  return (
    <span aria-hidden="true">
      {words.slice(0, count).join(" ")}
      {/* The rest keeps its place, so the bubble doesn't grow as he talks. */}
      <span className="opacity-0">
        {count > 0 && " "}
        {words.slice(count).join(" ")}
      </span>
    </span>
  );
}

/** What he is saying in a seat: its own line, or his reaction to something. */
export function TaSpeech({ id, line, className = "" }) {
  const { active, reaction, robot, copy } = useStage();
  const here = active === id;
  const text = here && reaction ? reaction.text : line;
  return (
    <p className={className}>
      <span className="sr-only">
        {copy.says} {text}
      </span>
      {here ? <Spoken key={`${text}-${reaction?.at ?? ""}`} text={text} robot={robot} /> : <span aria-hidden="true">{text}</span>}
    </p>
  );
}

const bubbleClass = "relative border border-cyan/35 bg-[#0B1322] shadow-[0_0_30px_rgb(var(--accent-cyan-rgb)/0.14)]";

/**
 * A section with T.A beside it. He stays on the screen while the visitor plays with
 * what is next to him: in the side column on wide screens, in a bar on phones.
 */
export function TaScene({ id, line, base, look, isRtl, children }) {
  return (
    <div className="lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-12">
      <div className="sticky top-[4.6rem] z-30 mb-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#070d1a] p-2 pe-3 lg:static lg:mb-0 lg:block lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
        <div className="contents lg:sticky lg:top-24 lg:block">
          <TaSeat id={id} base={base} look={look} side={isRtl ? -1 : 1} className="w-[5.5rem] shrink-0 lg:-mx-6 lg:w-[calc(100%+3rem)]" />
          <div className={`${bubbleClass} min-w-0 flex-1 rounded-xl px-3 py-2 lg:-mt-1 lg:rounded-2xl lg:p-4`}>
            <span aria-hidden="true" className="absolute -top-[7px] start-1/2 hidden h-3 w-3 rotate-45 border-s border-t border-cyan/35 bg-[#0B1322] ltr:-translate-x-1/2 rtl:translate-x-1/2 rtl:border-e rtl:border-s-0 lg:block" />
            <TaSpeech id={id} line={line} className="flex min-h-[4rem] items-center text-[13px] font-medium leading-snug text-white sm:text-base lg:min-h-[6.5rem] lg:justify-center lg:text-balance lg:text-center lg:text-base lg:leading-relaxed" />
          </div>
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
