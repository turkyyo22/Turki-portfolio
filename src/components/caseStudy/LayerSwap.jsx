"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";

import { EASE, Reveal, SmallMotion } from "./motionKit";

const LAYERS = [
  { id: "presentation", parts: [{ id: "screens", planned: "Flutter", shipped: "Flutter" }] },
  { id: "logic", parts: [{ id: "model", planned: "DeepSeek", shipped: "OpenAI" }] },
  { id: "data", parts: [{ id: "storage", planned: "Firebase", shipped: "Supabase" }] },
];

/** The three layers, with a switch between the planned providers and the shipped ones. */
export default function LayerSwap({ copy }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const [version, setVersion] = useState("planned");

  // Shows the plan first, then swaps once by itself.
  useEffect(() => {
    if (!seen) return undefined;
    const id = window.setTimeout(() => setVersion("shipped"), 1500);
    return () => window.clearTimeout(id);
  }, [seen]);

  return (
    <div className="mt-20 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <Reveal>
        <h3 className="text-2xl font-bold text-white md:text-3xl">{copy.swapTitle}</h3>
        <p className="mt-4 max-w-xl leading-relaxed text-muted">{copy.swapText}</p>
        <div role="group" aria-label={copy.swapTitle} className="mt-6 inline-flex rounded-xl border border-white/15 p-1">
          <SmallMotion>
            {["planned", "shipped"].map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={version === id}
                onClick={() => setVersion(id)}
                className={`relative rounded-lg px-5 py-2 text-sm font-bold transition-colors ${version === id ? "text-[#050a15]" : "text-white/75 hover:text-white"}`}
              >
                {version === id && <motion.span layoutId="layer-version" className="absolute inset-0 rounded-lg bg-cyan" transition={{ type: "spring", stiffness: 320, damping: 30 }} />}
                <span className="relative">{copy[id]}</span>
              </button>
            ))}
          </SmallMotion>
        </div>
      </Reveal>

      <SmallMotion>
        <ul ref={ref} className="space-y-3">
          {LAYERS.map((layer, index) => (
            <motion.li
              key={layer.id}
              className="rounded-2xl border border-white/10 bg-[#0B1322]/80 p-4"
              initial={{ opacity: 0, y: -24 * (index + 1) }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ type: "spring", stiffness: 120, damping: 16, delay: (LAYERS.length - index) * 0.12 }}
            >
              <h4 className="text-xs font-semibold text-muted">{copy.layers[layer.id]}</h4>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {layer.parts.map((part) => (
                  <Part key={part.id} label={copy.parts[part.id]} value={part[version]} changes={part.planned !== part.shipped} />
                ))}
              </div>
            </motion.li>
          ))}
        </ul>
      </SmallMotion>
    </div>
  );
}

function Part({ label, value, changes }) {
  return (
    <div className={`min-w-[9.5rem] flex-1 rounded-xl border px-4 py-3 ${changes ? "border-cyan/40 bg-cyan/[0.06]" : "border-white/10 bg-white/[0.03]"}`}>
      <p className="text-xs text-muted">{label}</p>
      <div className="relative mt-1 h-7 overflow-hidden [perspective:400px]">
        <AnimatePresence initial={false}>
          <motion.p
            key={value}
            dir="ltr"
            className="absolute inset-0 text-lg font-bold leading-7 text-white rtl:text-right"
            style={{ transformOrigin: "50% 50% -14px" }}
            initial={{ rotateX: -90, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: 90, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {value}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
