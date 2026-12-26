"use client";

import { Fragment, useEffect, useRef } from "react";
import { MotionConfig, animate, motion, useInView } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];

/**
 * Small, contained animations (a bar growing, a file moving to its folder) play
 * for everyone, including visitors who ask for reduced motion. Movement of whole
 * blocks (Reveal, the hero) stays outside this and turns into a plain fade.
 */
export function SmallMotion({ children }) {
  return <MotionConfig reducedMotion="never">{children}</MotionConfig>;
}

/** Fades a block in, sliding up a little, the first time it is scrolled into view. */
export function Reveal({ children, delay = 0, y = 28, amount = 0.2, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const wordVariants = {
  hidden: { opacity: 0, y: "90%", rotate: 4 },
  shown: (delay) => ({ opacity: 1, y: 0, rotate: 0, transition: { duration: 0.8, delay, ease: EASE } }),
};

/** A headline whose words rise into place one after another. Whole words only, so Arabic letters stay joined. */
export function RisingWords({ text, delay = 0 }) {
  return (
    <motion.span initial="hidden" whileInView="shown" viewport={{ once: true }}>
      {text.split(" ").map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          {/* The frame hides the word until it rises; its padding leaves room for Arabic marks. */}
          <span className="-my-[0.2em] inline-block overflow-hidden py-[0.2em] align-bottom">
            <motion.span className="inline-block" variants={wordVariants} custom={delay + index * 0.07}>
              {word}
            </motion.span>
          </span>{" "}
        </Fragment>
      ))}
    </motion.span>
  );
}

/**
 * The headline a page opens with. Its words rise into place too, but with CSS alone:
 * they can be read from the first paint, before any script has loaded.
 */
export function OpeningWords({ text }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={`${word}-${index}`}>
      <span className="opening opening-word" style={{ "--opening-delay": `${index * 0.05}s` }}>
        {word}
      </span>{" "}
    </Fragment>
  ));
}

/** A number that counts up when it is first seen. The page's HTML holds the final value. */
export function CountUp({ value, duration = 1.4, ease = EASE, className = "" }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });

  useEffect(() => {
    if (!seen || !ref.current) return undefined;
    const node = ref.current;
    const show = (number) => {
      node.textContent = Math.round(number).toLocaleString("en-US");
    };
    const controls = animate(0, value, { duration, ease, onUpdate: show });
    return () => {
      controls.stop();
      show(value);
    };
  }, [seen, value, duration, ease]);

  return (
    <bdi ref={ref} dir="ltr" className={className}>
      {value.toLocaleString("en-US")}
    </bdi>
  );
}

/** A section with the site's heading style, its title rising in word by word. */
export function CaseSection({ id, eyebrow, title, lead, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="w-full pt-28 md:pt-36">
      <div className="mb-10 max-w-3xl md:mb-14">
        <Reveal y={12}>
          <p className="mb-3 font-label text-xs font-medium uppercase tracking-[0.14em] text-cyan rtl:text-sm rtl:tracking-normal">{eyebrow}</p>
        </Reveal>
        <h2 id={`${id}-title`} className="text-balance text-3xl font-bold leading-tight text-white md:text-5xl md:leading-[1.15]">
          <RisingWords text={title} />
        </h2>
        {lead && (
          <Reveal delay={0.15} y={16}>
            <p className="mt-5 text-base leading-relaxed text-muted md:text-lg">{lead}</p>
          </Reveal>
        )}
      </div>
      {children}
    </section>
  );
}

export const cardClass = "rounded-2xl border border-white/10 bg-[#0B1322]/80 p-5 backdrop-blur-md sm:p-7";

/** A lit, opaque part (it covers the lines behind it), tinted with the visitor's accent colour. */
export const litClass = "bg-[color-mix(in_srgb,var(--accent-cyan)_13%,#0b1322)]";
