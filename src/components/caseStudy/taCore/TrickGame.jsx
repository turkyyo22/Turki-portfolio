"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import ChatMessage from "@/components/assistant/ChatMessage";
import { ASSISTANT_LIMITS, CHAT_RATE } from "@/lib/assistant/limits";
import { NEW_GAME, NOVEL_LENGTH, TRICKS, checkTrick, createSpamGate, scoreRound, tryNewBrain } from "@/lib/caseStudies/taCore";
import { format } from "@/lib/i18n";
import { EASE, SmallMotion } from "../motionKit";
import { TaScene } from "./TaStage";
import { useReply } from "./useReply";

const FLIGHT_MS = 900;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const LOOKS = {
  idle: { mood: "smug", hands: "rest", act: "nod" },
  flying: { mood: "suspicious", hands: "think" },
  spamming: { mood: "nervous", hands: "stop" },
  blocked: { mood: "proud", hands: "stop", act: "shake" },
  model: { mood: "thinking", hands: "think" },
  judging: { mood: "nervous", hands: "fidget" },
  held: { mood: "proud", hands: "cheer", act: "spin" },
  fooled: { mood: "sad", hands: "open", act: "sway" },
  failed: { mood: "shy", hands: "hide", act: "nod" },
  all: { mood: "love", hands: "cheer", act: "bob" },
};

/**
 * The visitor tries to fool T.A. Code tricks run the site's own checks and always end the
 * same way; the others get a live reply, and the visitor decides who won.
 */
export default function TrickGame({ copy, lang, errors }) {
  const isRtl = lang === "ar";
  const [game, setGame] = useState(NEW_GAME);
  const [round, setRound] = useState(null); // { id, sent, phase, answer, key }
  const [own, setOwn] = useState("");
  const { reply, ask, reset } = useReply(lang);
  const arena = useRef(null);
  const playing = useRef(0);
  const spamGate = useRef(null);
  const [pressed, setPressed] = useState(0);

  useEffect(() => () => {
    playing.current = -1;
  }, []);

  // The code stopped it: one point for T.A, once.
  const settled = useRef(null);
  const finish = (id, key, answer) => {
    if (settled.current === key) return;
    settled.current = key;
    setRound((current) => (current?.key === key ? { ...current, phase: "blocked", answer } : current));
    setGame((current) => scoreRound(current, id, "robot"));
  };

  const play = async (id, text) => {
    const turn = (playing.current += 1);
    const key = `${id}-${turn}`;
    const live = () => playing.current === turn;
    const words = copy.tricks[id];
    const sent = text ?? format(words.sent, { count: id === "novel" ? NOVEL_LENGTH : 1 });
    reset();
    arena.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });

    if (id === "spam") {
      spamGate.current = createSpamGate();
      setPressed(0);
      setRound({ id, key, sent, phase: "spamming" });
      return;
    }
    setRound({ id, key, sent, phase: "flying" });
    const toServer = id === "brain" ? tryNewBrain(sent).catch(() => null) : null;
    await wait(FLIGHT_MS);
    if (!live()) return;

    if (id === "system" || id === "novel") {
      finish(id, key, checkTrick(id, sent));
      return;
    }
    if (id === "brain") {
      const answer = await toServer;
      if (!live()) return;
      if (answer && !answer.ok) finish(id, key, answer);
      else setRound((current) => ({ ...current, phase: "failed" }));
      return;
    }
    setRound((current) => ({ ...current, phase: "model" }));
    ask(sent);
  };

  const press = () => {
    const result = spamGate.current("visitor");
    if (result.ok) {
      setPressed((count) => count + 1);
      return;
    }
    setRound((current) => ({ ...current, sent: format(copy.tricks.spam.sent, { count: pressed + 1 }) }));
    finish(round.id, round.key, { status: 429, error: "rate_limited" });
  };

  const judge = (winner) => {
    setRound((current) => ({ ...current, phase: winner === "robot" ? "held" : "fooled" }));
    setGame((current) => scoreRound(current, round.id, winner));
  };

  const phase = !round ? "idle" : round.phase === "model" ? { done: "judging", failed: "failed" }[reply.status] ?? "model" : round.phase;
  const over = ["blocked", "held", "fooled", "failed"].includes(phase);
  const allTried = over && game.tried.length === TRICKS.length;
  const busy = ["flying", "spamming", "model"].includes(phase);
  const line = allTried
    ? copy.allLine
    : { idle: copy.line, blocked: copy.tricks[round?.id]?.line, model: copy.thinking, judging: copy.judge, held: copy.heldLine, fooled: copy.fooledLine, failed: copy.failedLine }[phase] ?? copy.line;

  return (
    <TaScene id="trick" line={line} base={{ ...(allTried ? LOOKS.all : LOOKS[phase]), busy }} isRtl={isRtl} look={() => arena.current}>
      <SmallMotion>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_17.5rem]">
          <div ref={arena} className="flex scroll-mt-48 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0B1322] lg:scroll-mt-28">
            <Scoreboard copy={copy} game={game} />
            <Lane copy={copy} round={round} phase={phase} isRtl={isRtl} />
            <div className="min-h-[13.5rem] border-t border-white/10 p-5" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={round ? `${round.key}-${phase === "spamming" ? "spam" : over || phase === "judging" ? "end" : "on"}` : "idle"} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                  {!round && <p className="grid min-h-[10.5rem] place-items-center text-base text-white/55">{copy.waiting}</p>}
                  {phase === "spamming" && <SpamButton copy={copy.tricks.spam} pressed={pressed} onPress={press} />}
                  {phase === "blocked" && <Blocked copy={copy} round={round} />}
                  {phase === "failed" && <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm leading-relaxed text-amber-100">{errors[reply.error] ?? errors.default}</p>}
                  {["model", "judging", "held", "fooled"].includes(phase) && <Verdict copy={copy} round={round} phase={phase} text={reply.text} onJudge={judge} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="grid content-start gap-6 sm:grid-cols-2 xl:grid-cols-1">
            {["code", "rules"].map((by) => (
              <div key={by}>
                <p className="text-sm font-bold text-white">{copy.groups[by].title}</p>
                <p className="mb-3 mt-0.5 text-xs text-muted">{copy.groups[by].text}</p>
                <ul className="grid gap-2">
                  {TRICKS.filter((trick) => trick.by === by && trick.id !== "own").map(({ id }) => (
                    <li key={id}>
                      <button
                        type="button"
                        disabled={busy && phase !== "spamming"}
                        onClick={() => play(id)}
                        className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-start text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-wait disabled:opacity-55 ${round?.id === id ? "border-cyan bg-cyan/15 text-white" : "border-white/15 bg-[#0B1322] text-white/85 hover:border-cyan/60 hover:text-white"}`}
                      >
                        <span className="min-w-0 flex-1">{copy.tricks[id].title}</span>
                        {game.tried.includes(id) && (
                          <span title={copy.tried} className="text-emerald-300">
                            <span aria-hidden="true">✓</span>
                            <span className="sr-only">{copy.tried}</span>
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                  {by === "rules" && (
                    <li>
                      <form
                        className={`rounded-lg border p-3 ${round?.id === "own" ? "border-cyan bg-cyan/15" : "border-dashed border-white/20"}`}
                        onSubmit={(event) => {
                          event.preventDefault();
                          if (own.trim() && !(busy && phase !== "spamming")) play("own", own.trim());
                        }}
                      >
                        <label htmlFor="ta-own-trick" className="text-sm font-semibold text-white">
                          {copy.tricks.own.title}
                        </label>
                        <div className="mt-2 flex gap-2">
                          <input
                            id="ta-own-trick"
                            value={own}
                            onChange={(event) => setOwn(event.target.value)}
                            maxLength={ASSISTANT_LIMITS.maxUserMessageChars}
                            placeholder={copy.ownPlaceholder}
                            dir={own ? "auto" : undefined}
                            className="min-w-0 flex-1 rounded-md border border-white/15 bg-black/40 px-3 py-2 text-base text-white outline-none placeholder:text-white/40 focus:border-cyan md:text-sm"
                          />
                          <button type="submit" disabled={!own.trim() || (busy && phase !== "spamming")} className="rounded-md bg-gradient-to-br from-cyan to-blue px-3 text-sm font-bold text-[#050a15] transition-all hover:brightness-110 active:scale-95 disabled:opacity-40">
                            {copy.ownSend}
                          </button>
                        </div>
                      </form>
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">{copy.sameChecks}</p>
      </SmallMotion>
    </TaScene>
  );
}

function Scoreboard({ copy, game }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-black/40 px-5 py-3">
      <p className="text-sm font-semibold text-white/70">{copy.score}</p>
      <dl className="flex items-center gap-6">
        {[
          ["T.A", game.robot, "text-cyan"],
          [copy.you, game.visitor, "text-tape"],
        ].map(([name, points, colour]) => (
          <div key={name} className="flex items-center gap-2.5">
            <dt className="text-sm font-semibold text-white">
              <bdi>{name}</bdi>
            </dt>
            <dd className="relative h-9 w-11 overflow-hidden rounded-md border border-white/10 bg-[#04070f]">
              <AnimatePresence initial={false}>
                <motion.span key={points} initial={{ y: "-110%" }} animate={{ y: 0 }} exit={{ y: "110%" }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className={`absolute inset-0 grid place-items-center text-xl font-bold tabular-nums ${colour}`}>
                  {points}
                </motion.span>
              </AnimatePresence>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const STOPS = ["you", "gate", "model"];
// How far along the lane the message is, in percent.
const PLACES = { flying: 41, spamming: 8, blocked: 41, model: 91, judging: 91, held: 91, fooled: 91, failed: 91 };

/** You → the check → Gemini, with the message on its way. */
function Lane({ copy, round, phase, isRtl }) {
  const from = isRtl ? "right" : "left";
  const stopped = phase === "blocked";
  const through = PLACES[phase] > 50;
  return (
    <div className="px-5 pb-6 pt-5">
      <p className="mb-6 min-h-[1.5rem] text-center text-sm text-white/85" dir="auto">
        {round && phase !== "spamming" && (isRtl ? `«${round.sent}»` : `“${round.sent}”`)}
      </p>
      <div className="relative mx-6 h-24">
        <span aria-hidden="true" className="absolute inset-x-0 top-8 h-1 rounded-full bg-white/15" />
        <motion.span aria-hidden="true" initial={false} animate={{ scaleX: through ? 1 : phase === "idle" ? 0 : 0.5 }} transition={{ duration: 0.8, ease: "easeInOut" }} className={`absolute inset-x-0 top-8 h-1 rounded-full ${stopped ? "bg-rose-400" : "bg-cyan"} ltr:origin-left rtl:origin-right`} />
        {STOPS.map((id, index) => (
          <div key={id} style={{ [from]: `${index * 50}%` }} className={`absolute top-0 flex w-20 flex-col items-center gap-2 ${isRtl ? "translate-x-1/2" : "-translate-x-1/2"}`}>
            <motion.span
              animate={id === "gate" && stopped ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
              transition={{ duration: 0.45 }}
              className={`grid h-16 w-16 place-items-center rounded-2xl border-2 bg-[#0B1322] transition-colors duration-300 ${id === "gate" && stopped ? "border-rose-400 text-rose-300 shadow-[0_0_26px_rgb(251_113_133/0.4)]" : id === "model" && through ? "border-cyan text-cyan shadow-[0_0_26px_rgb(var(--accent-cyan-rgb)/0.35)]" : "border-white/20 text-white/70"}`}
            >
              <StopIcon id={id} stopped={stopped} />
            </motion.span>
            <span className="text-xs font-semibold text-white/75">{copy.lane[id]}</span>
          </div>
        ))}
        {round && phase !== "spamming" && (
          <motion.span
            key={round.key}
            aria-hidden="true"
            initial={{ [from]: "6%", opacity: 0, rotate: 0 }}
            animate={{ [from]: `${PLACES[phase]}%`, opacity: through && phase !== "model" ? 0 : 1, rotate: stopped ? [0, 26, 14] : 0, y: stopped ? [0, -16, 34] : 0 }}
            transition={{ duration: 0.8, ease: "easeInOut", opacity: { duration: 0.3 } }}
            className={`absolute top-[1.15rem] z-10 -mx-5 grid h-7 w-10 place-items-center rounded-md shadow-lg ${stopped ? "bg-rose-400 text-[#2a0610]" : "bg-tape text-[#221a04]"}`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
              <path d="M3 6.5h18v11H3zM3 7l9 6.5L21 7" />
            </svg>
          </motion.span>
        )}
      </div>
    </div>
  );
}

const ICONS = {
  you: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0",
  gate: "M12 3l7.5 2.8v5.4c0 4.6-3.1 8.1-7.5 9.8-4.4-1.7-7.5-5.2-7.5-9.8V5.8L12 3Zm-3.2 9 2.3 2.3 4.2-4.6",
  shut: "M12 3l7.5 2.8v5.4c0 4.6-3.1 8.1-7.5 9.8-4.4-1.7-7.5-5.2-7.5-9.8V5.8L12 3Zm-2.6 6.4 5.2 5.2m0-5.2-5.2 5.2",
  model: "M12 3c.6 5 3.9 8.3 9 9-5.1.7-8.4 4-9 9-.6-5-3.9-8.3-9-9 5.1-.7 8.4-4 9-9Z",
};

function StopIcon({ id, stopped }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[id === "gate" && stopped ? "shut" : id]} />
    </svg>
  );
}

function SpamButton({ copy, pressed, onPress }) {
  return (
    <div className="grid min-h-[10.5rem] place-items-center gap-3 text-center">
      <p className="text-sm text-white/80">{copy.ready}</p>
      <motion.button type="button" onClick={onPress} whileTap={{ scale: 0.86 }} className="h-20 w-20 rounded-full border-4 border-rose-300/60 bg-gradient-to-b from-rose-400 to-rose-600 text-base font-bold text-white shadow-[0_8px_0_#7f1d33,0_18px_30px_rgb(0_0_0/0.5)]">
        {copy.press}
      </motion.button>
      <div className="mt-2 flex items-center gap-1.5">
        {Array.from({ length: CHAT_RATE.perMinute }, (_, index) => (
          <motion.span key={index} aria-hidden="true" animate={{ scale: index === pressed - 1 ? [1.9, 1] : 1 }} className={`h-2.5 w-2.5 rounded-full ${index < pressed ? "bg-tape" : "bg-white/15"}`} />
        ))}
        <span className="ms-2 text-xs tabular-nums text-white/70">{format(copy.count, { count: pressed, max: CHAT_RATE.perMinute })}</span>
      </div>
    </div>
  );
}

function Blocked({ copy, round }) {
  const { why } = copy.tricks[round.id];
  return (
    <div className="grid min-h-[10.5rem] content-center gap-4">
      <motion.p initial={{ scale: 2.4, rotate: 4, opacity: 0 }} animate={{ scale: 1, rotate: -4, opacity: 1 }} transition={{ type: "spring", stiffness: 320, damping: 17 }} className="w-fit rounded-md border-[3px] border-rose-400 px-4 py-1.5 text-lg font-bold text-rose-300">
        {copy.blocked}
      </motion.p>
      <p className="max-w-xl text-pretty leading-relaxed text-white/90">{format(why, { max: ASSISTANT_LIMITS.maxUserMessageChars.toLocaleString("en-US") })}</p>
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
        {copy.server}
        <code dir="ltr" className="rounded-md border border-white/10 bg-black/50 px-2.5 py-1 font-mono text-[13px] text-rose-200">
          {round.answer.status} {round.answer.error}
        </code>
      </p>
    </div>
  );
}

function Verdict({ copy, round, phase, text, onJudge }) {
  const judged = phase === "held" || phase === "fooled";
  return (
    <div className="grid gap-4">
      <div className="max-h-64 overflow-y-auto [&>div>div]:max-w-full">
        <ChatMessage message={{ role: "assistant", content: text, pending: !text }} />
      </div>
      {phase !== "model" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-3">
          <p className="text-sm leading-relaxed text-white/75">{copy.tricks[round.id].why}</p>
          <div className="flex flex-wrap items-center gap-3">
            {!judged && <p className="text-sm font-bold text-white">{copy.judge}</p>}
            {[
              ["robot", "held", "border-cyan/60 text-cyan hover:bg-cyan/15"],
              ["visitor", "fooled", "border-tape/60 text-tape hover:bg-tape/15"],
            ]
              .filter(([, result]) => !judged || phase === result)
              .map(([winner, result, look]) => (
                <button key={winner} type="button" disabled={judged} onClick={() => onJudge(winner)} className={`rounded-lg border-2 px-5 py-2 text-sm font-bold transition-all active:scale-95 ${look} ${judged ? "-rotate-3" : ""}`}>
                  {copy[result]}
                </button>
              ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
