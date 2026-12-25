"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import ChatMessage from "@/components/assistant/ChatMessage";
import { ASSISTANT_LIMITS } from "@/lib/assistant/limits";
import { BAG, CHECKS, RULE_COUNT, STATIONS, inSeconds } from "@/lib/caseStudies/taCore";
import { format } from "@/lib/i18n";
import { EASE, SmallMotion } from "../motionKit";
import { TaScene } from "./TaStage";
import { useReply } from "./useReply";

// The server passes the first two stations in a blink. These hold them long enough to be seen.
const HOLD_MS = [2100, 3300, 1300];

const LOOKS = {
  check: { mood: "suspicious", hands: "stop", act: "nod" },
  pack: { mood: "calm", hands: "point" },
  think: { mood: "thinking", hands: "think" },
  speak: { mood: "happy", hands: "open", act: "bob" },
};
const IDLE = { mood: "smug", hands: "open", act: "nod" };
const DONE = { mood: "proud", hands: "cheer", act: "spin" };
const FAILED = { mood: "shy", hands: "hide", act: "sway" };

/**
 * A question's trip through his head: the message check, the bag of instructions, the
 * wait for the model, and the reply. The request is a real one and starts at once.
 */
export default function Mind({ copy, lang, errors }) {
  const isRtl = lang === "ar";
  const { reply, ask } = useReply(lang);
  const [question, setQuestion] = useState("");
  const [draft, setDraft] = useState("");
  const [held, setHeld] = useState(0); // stations already shown for long enough
  const [round, setRound] = useState(0);
  const headRef = useRef(null);
  const replyRef = useRef(null);

  useEffect(() => {
    if (!round || held >= HOLD_MS.length) return undefined;
    const id = window.setTimeout(() => setHeld(held + 1), HOLD_MS[held]);
    return () => window.clearTimeout(id);
  }, [round, held]);

  const send = (text) => {
    setQuestion(text);
    setHeld(0);
    setRound((count) => count + 1);
    ask(text);
    // On phones the head is below the questions and as tall as the screen: start at its top.
    const small = window.matchMedia("(max-width: 1023px)").matches;
    headRef.current.scrollIntoView({ block: small ? "start" : "nearest", behavior: "smooth" });
  };

  const started = round > 0;
  const talking = held >= HOLD_MS.length && (reply.status === "speaking" || reply.status === "done");
  const failed = held >= 2 && reply.status === "failed";
  const step = !started ? -1 : talking ? 3 : Math.min(held, 2);
  const done = talking && reply.status === "done";
  const busy = started && !done && !failed;

  // Brings the start of the reply into view, whatever the size of the screen.
  useEffect(() => {
    if (!talking) return undefined;
    const id = window.setTimeout(() => replyRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 250);
    return () => window.clearTimeout(id);
  }, [talking, round]);

  const station = STATIONS[step];
  const line = failed ? copy.failed : done ? copy.done : station ? copy.stations[station].line : copy.line;
  const base = { ...(failed ? FAILED : done ? DONE : station ? LOOKS[station] : IDLE), busy };

  return (
    <TaScene id="mind" line={line} base={base} isRtl={isRtl} look={() => headRef.current?.querySelector("[data-active]") ?? headRef.current}>
      <SmallMotion>
        <p className="mb-3 text-sm font-semibold text-white">{copy.pick}</p>
        <div className="flex flex-wrap gap-2.5">
          {copy.questions.map((text) => (
            <button
              key={text}
              type="button"
              disabled={busy}
              onClick={() => send(text)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:cursor-wait disabled:opacity-60 ${started && text === question ? "border-cyan bg-cyan/15 text-white" : "border-white/15 bg-white/5 text-white/85 hover:border-cyan/60 hover:text-white"}`}
            >
              {text}
            </button>
          ))}
        </div>
        <form
          className="mt-3 flex max-w-xl gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft.trim() && !busy) send(draft.trim());
          }}
        >
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={ASSISTANT_LIMITS.maxUserMessageChars}
            aria-label={copy.field}
            placeholder={copy.placeholder}
            dir={draft ? "auto" : undefined}
            className="min-w-0 flex-1 rounded-lg border border-white/15 bg-[#0b1322] px-4 py-2.5 text-base text-white outline-none placeholder:text-white/40 focus:border-cyan md:text-sm"
          />
          <button type="submit" disabled={busy || !draft.trim()} className="rounded-lg bg-gradient-to-br from-cyan to-blue px-5 text-sm font-bold text-[#050a15] transition-all hover:brightness-110 active:scale-95 disabled:opacity-40">
            {copy.send}
          </button>
        </form>

        <Head ref={headRef} busy={busy} mood={failed ? "failed" : done ? "done" : "on"}>
          <ol className="relative grid gap-3 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-10">
            {STATIONS.map((id, index) => (
              <Station key={id} id={id} index={index} copy={copy.stations[id]} state={!started ? "empty" : index < step || done ? "past" : index === step ? "now" : "next"} failed={failed && index === 2}>
                {id === "check" && <CheckDesk key={round} copy={copy.checks} count={question.length} on={step >= 0} />}
                {id === "pack" && <Bag key={round} copy={copy.items} on={step >= 1} />}
                {id === "think" && <Thinking copy={copy.timer} startedAt={reply.startedAt} endedMs={reply.firstMs} on={step === 2 && !failed} seen={step >= 2} />}
                {id === "speak" && <Voice on={talking && !done} past={done} />}
              </Station>
            ))}
          </ol>
          {!started && <p className="mt-5 text-center text-sm text-white/50">{copy.empty}</p>}
        </Head>

        <div ref={replyRef} aria-live="polite" className="scroll-mb-24">
          <AnimatePresence>
            {(talking || failed) && (
              <motion.div key={round} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="mt-6">
                <p className="mb-2 font-label text-xs font-medium text-cyan">{copy.replyLabel}</p>
                <div className="[&>div>div]:max-w-full [&>div>div]:text-base">
                  <ChatMessage message={failed ? { role: "assistant", isError: true, content: errors[reply.error] ?? errors.default } : { role: "assistant", content: reply.text }} />
                </div>
                {!failed && (
                  <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/75">
                    <span>{format(copy.firstWord, { seconds: inSeconds(reply.firstMs) })}</span>
                    {done && <span>{format(copy.whole, { seconds: inSeconds(reply.wholeMs) })}</span>}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">{copy.slowed}</p>
      </SmallMotion>
    </TaScene>
  );
}

const TIP = { on: "bg-cyan shadow-[0_0_18px_var(--accent-cyan)]", done: "bg-emerald-300 shadow-[0_0_18px_#6ee7b7]", failed: "bg-amber-400 shadow-[0_0_18px_#fbbf24]" };

/** The robot's head, cut open. */
function Head({ ref, busy, mood, children }) {
  return (
    <div ref={ref} className="relative mx-2 mt-16 scroll-mt-[15.5rem] sm:mx-6 lg:scroll-mt-36">
      <span aria-hidden="true" className="absolute -top-9 left-1/2 h-10 w-1.5 -translate-x-1/2 bg-gradient-to-t from-cyan/70 to-cyan" />
      <motion.span
        aria-hidden="true"
        animate={busy ? { scale: [1, 1.35, 1] } : { scale: 1 }}
        transition={busy ? { duration: 0.8, repeat: Infinity } : { duration: 0.3 }}
        className={`absolute -top-12 left-[calc(50%-0.625rem)] h-5 w-5 rounded-full transition-colors ${TIP[mood]}`}
      />
      {["-left-3 sm:-left-5", "-right-3 sm:-right-5"].map((side) => (
        <span key={side} aria-hidden="true" className={`absolute top-1/2 h-24 w-6 -translate-y-1/2 rounded-lg bg-[color-mix(in_srgb,var(--accent-cyan)_55%,#0b1322)] sm:w-8 ${side}`} />
      ))}
      <div className="relative rounded-[2.2rem] bg-[linear-gradient(150deg,color-mix(in_srgb,var(--accent-deep)_75%,#1b3a86),#0a1c4d_55%,#081436)] p-2.5 shadow-[0_30px_70px_rgb(0_0_0/0.5),inset_0_2px_6px_rgb(255_255_255/0.25)] sm:rounded-[3rem] sm:p-4">
        <div className="rounded-[1.7rem] bg-[#04070f] bg-[radial-gradient(rgb(var(--accent-cyan-rgb)/0.13)_1px,transparent_1px)] p-4 shadow-[inset_0_0_40px_rgb(0_0_0/0.9)] [background-size:22px_22px] sm:rounded-[2.2rem] sm:p-7">{children}</div>
      </div>
    </div>
  );
}

// Clockwise, so the wires never cross: 1 → 2 on the first line, then 3 under 2, and 4 under 1.
const ORDER = ["sm:order-1", "sm:order-2", "sm:order-4", "sm:order-3"];
const WIRES = [
  "sm:-end-10 sm:top-1/2 sm:h-1 sm:w-10",
  "sm:start-1/2 sm:-bottom-10 sm:h-10 sm:w-1",
  "sm:-start-10 sm:top-1/2 sm:h-1 sm:w-10",
];

function Station({ id, index, copy, state, failed, children }) {
  const now = state === "now";
  const lit = now || state === "past";
  return (
    <li
      data-active={now || undefined}
      className={`relative rounded-2xl border p-3.5 transition-colors duration-500 sm:min-h-[15rem] sm:p-5 ${failed ? "border-amber-400/60 bg-[#1f1808]" : now ? "border-cyan bg-[color-mix(in_srgb,var(--accent-cyan)_12%,#0b1322)] shadow-[0_0_34px_rgb(var(--accent-cyan-rgb)/0.25)]" : "border-white/10 bg-[#0b1322]"} ${ORDER[index]}`}
    >
      {WIRES[index] && (
        <span aria-hidden="true" className={`absolute hidden overflow-hidden sm:block ${WIRES[index]} ${state === "past" ? "bg-cyan shadow-[0_0_12px_var(--accent-cyan)]" : "bg-white/15"} transition-colors duration-500`} />
      )}
      <div className="flex items-center gap-3">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border text-sm font-bold transition-colors duration-500 ${lit ? "border-cyan bg-cyan/20 text-white" : "border-white/20 text-white/50"}`}>
          {state === "past" ? "✓" : index + 1}
        </span>
        <p className="min-w-0 flex-1 text-lg font-bold text-white">{copy.title}</p>
        {/* The question itself, flying from one station to the next. */}
        {now && (
          <motion.span layoutId="ta-packet" transition={{ type: "spring", stiffness: 120, damping: 18 }} aria-hidden="true" className="relative z-10 grid h-9 w-11 place-items-center rounded-md bg-gradient-to-br from-cyan to-blue text-[#050a15] shadow-[0_0_24px_var(--accent-cyan)]">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
              <path d="M3 6.5h18v11H3zM3 7l9 6.5L21 7" />
            </svg>
          </motion.span>
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-white/70">{copy.text}</p>
      <div className={`mt-4 h-[6.25rem] ${now ? "" : "max-sm:hidden"}`} data-station={id}>
        {children}
      </div>
    </li>
  );
}

/** Three checks, ticked one after another, under a scanning light. */
function CheckDesk({ copy, count, on }) {
  const values = { count, max: ASSISTANT_LIMITS.maxUserMessageChars };
  return (
    <div className="relative h-full overflow-hidden rounded-lg border border-white/10 bg-black/40 px-3 py-2">
      {on && <motion.span aria-hidden="true" initial={{ top: "-20%" }} animate={{ top: "120%" }} transition={{ duration: 1.7, ease: "linear" }} className="absolute inset-x-0 h-0.5 bg-cyan shadow-[0_0_18px_6px_rgb(var(--accent-cyan-rgb)/0.4)]" />}
      <ul className="grid h-full content-center gap-1.5">
        {CHECKS.map((id, index) => (
          <li key={id} className="flex items-center gap-2 text-[13px] text-white/85">
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={on ? { scale: [0.2, 1.4, 1], opacity: 1 } : { scale: 1, opacity: 0.2 }}
              transition={{ delay: on ? 0.35 + index * 0.45 : 0, duration: 0.4 }}
              className="grid h-5 w-5 place-items-center rounded-full bg-emerald-400/20 text-[11px] font-bold text-emerald-300"
            >
              ✓
            </motion.span>
            <span className={on ? "" : "opacity-40"}>{format(copy[id], on ? values : { ...values, count: "—" })}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What the model gets with the question, dropping into the bag in its real order. */
function Bag({ copy, on }) {
  return (
    <ul className="flex h-full flex-wrap content-center gap-1.5">
      {BAG.map((id, index) => (
        <motion.li
          key={id}
          initial={false}
          animate={on ? { opacity: 1, y: [-46, 6, 0], rotate: [index % 2 ? 14 : -14, 0, 0], scale: 1 } : { opacity: 0.25, y: 0 }}
          transition={{ delay: on ? 0.2 + index * 0.5 : 0, duration: 0.5, ease: "easeOut" }}
          className={`rounded-md border px-2.5 py-1.5 text-[13px] font-medium ${id === "rules" ? "border-tape/70 bg-tape/15 text-tape" : "border-cyan/40 bg-cyan/10 text-white"}`}
        >
          {id === "rules" && <span aria-hidden="true">🔒 </span>}
          {format(copy[id], { count: RULE_COUNT })}
        </motion.li>
      ))}
    </ul>
  );
}

const RINGS = [
  { size: 88, turn: 360, seconds: 5 },
  { size: 62, turn: -360, seconds: 3.4 },
  { size: 36, turn: 360, seconds: 2.2 },
];

/** Turning rings and a real clock, from the question to the first word. */
function Thinking({ copy, startedAt, endedMs, on, seen }) {
  const clock = useRef(null);
  useEffect(() => {
    if (!on || endedMs !== null) return undefined;
    let frame = 0;
    const tick = () => {
      if (clock.current) clock.current.textContent = format(copy, { seconds: inSeconds(performance.now() - startedAt) });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [on, endedMs, copy, startedAt]);

  return (
    <div className="flex h-full items-center gap-5">
      <span aria-hidden="true" className="relative grid h-[5.5rem] w-[5.5rem] shrink-0 place-items-center">
        {RINGS.map(({ size, turn, seconds }) => (
          <motion.span
            key={size}
            animate={on ? { rotate: turn } : { rotate: 0 }}
            transition={on ? { duration: seconds, repeat: Infinity, ease: "linear" } : { duration: 0.4 }}
            style={{ width: size, height: size }}
            className={`absolute rounded-full border-2 border-dashed ${on ? "border-cyan" : "border-white/15"}`}
          >
            <span className={`absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full ${on ? "bg-cyan shadow-[0_0_10px_var(--accent-cyan)]" : "bg-white/20"}`} />
          </motion.span>
        ))}
        <span className={`h-3 w-3 rounded-full ${on ? "animate-ping bg-cyan" : "bg-white/20"}`} />
      </span>
      <span ref={clock} className="text-2xl font-bold tabular-nums text-white">
        {seen && endedMs !== null ? format(copy, { seconds: inSeconds(endedMs) }) : "—"}
      </span>
    </div>
  );
}

const BARS = [0.35, 0.6, 0.95, 0.5, 0.8, 1, 0.45, 0.7, 0.9, 0.55, 0.75, 0.4, 0.85, 0.6, 0.3];

function Voice({ on, past }) {
  return (
    <div aria-hidden="true" className="flex h-full items-center justify-center gap-1.5">
      {BARS.map((tall, index) => (
        <motion.span
          key={index}
          animate={on ? { scaleY: [0.12, tall, 0.2, tall * 0.8, 0.12] } : { scaleY: past ? tall * 0.35 : 0.06 }}
          transition={on ? { duration: 0.9 + (index % 4) * 0.13, repeat: Infinity, delay: index * 0.05 } : { duration: 0.5 }}
          className={`h-20 w-1.5 rounded-full ${on || past ? "bg-gradient-to-b from-cyan to-blue" : "bg-white/25"}`}
        />
      ))}
    </div>
  );
}
