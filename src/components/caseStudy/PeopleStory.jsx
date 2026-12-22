"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";

import { PEOPLE_SCENES, RESPONDENTS } from "@/lib/caseStudies/munset";
import { format } from "@/lib/i18n";
import { EASE, SmallMotion } from "./motionKit";
import { peopleLayout } from "./peopleLayout";

const PERSON = "M0 -13a5.2 5.2 0 1 1 0 10.4a5.2 5.2 0 0 1 0-10.4ZM-8 11.5V6.2A7.2 7.2 0 0 1-.8-1H.8A7.2 7.2 0 0 1 8 6.2v5.3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1-8 11.5Z";

/**
 * The survey as 53 people. The figure stays in place while the text scrolls past;
 * each scene regroups the people, with the ones it talks about lit up in front.
 */
export default function PeopleStory({ copy, isRtl }) {
  const [scene, setScene] = useState(0);
  const { count } = PEOPLE_SCENES[scene];

  return (
    <div className="grid gap-x-12 lg:grid-cols-2">
      <div className="sticky top-16 z-10 -mx-4 self-start bg-deep/90 px-4 pb-9 pt-6 [mask-image:linear-gradient(#000_88%,transparent)] sm:-mx-8 sm:px-8 lg:top-24 lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-4 lg:[mask-image:none]">
        <People scene={scene} isRtl={isRtl} />
        <p aria-hidden="true" className="mt-1 text-center text-sm text-muted lg:mt-4">
          <RollingNumber value={count || RESPONDENTS} />
          <span className={`ms-2 transition-opacity duration-300 ${count ? "opacity-100" : "opacity-0"}`}>{format(copy.ofTotal, { total: RESPONDENTS })}</span>
        </p>
      </div>

      <ol className="pb-[12vh]">
        {PEOPLE_SCENES.map(({ id }, index) => (
          <motion.li
            key={id}
            onViewportEnter={() => setScene(index)}
            viewport={{ margin: "-55% 0px -35% 0px" }}
            className="flex min-h-[62vh] items-center lg:min-h-[78vh]"
          >
            <div className={`transition-opacity duration-500 ${scene === index ? "opacity-100" : "opacity-40"}`}>
              <h3 className="text-2xl font-bold leading-snug text-white md:text-4xl md:leading-snug">{copy.scenes[id].title}</h3>
              <p className="mt-3 max-w-md text-base leading-relaxed text-muted md:text-lg">{copy.scenes[id].text}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

function People({ scene, isRtl }) {
  const people = peopleLayout(PEOPLE_SCENES[scene].count, scene, isRtl);
  return (
    <SmallMotion>
      <svg viewBox="0 0 400 330" aria-hidden="true" className="mx-auto h-[34svh] w-full max-w-lg overflow-visible lg:h-[56vh]">
        {people.map((person, index) => (
          <motion.g
            key={index}
            initial={false}
            animate={{ x: person.x, y: person.y, scale: person.scale }}
            transition={{ type: "spring", stiffness: 70, damping: 15, delay: (index % 13) * 0.018 }}
          >
            <path d={PERSON} className={`transition-colors duration-500 ${person.lit ? "fill-cyan" : "fill-white/25"}`} />
          </motion.g>
        ))}
      </svg>
    </SmallMotion>
  );
}

/** A number that rolls from its previous value to the new one. */
function RollingNumber({ value }) {
  const ref = useRef(null);
  const shown = useRef(value);

  useEffect(() => {
    const controls = animate(shown.current, value, {
      duration: 0.8,
      ease: EASE,
      onUpdate: (number) => {
        shown.current = number;
        if (ref.current) ref.current.textContent = String(Math.round(number));
      },
    });
    return () => controls.stop();
  }, [value]);

  return (
    <bdi ref={ref} dir="ltr" className="text-4xl font-bold text-white lg:text-6xl">
      {RESPONDENTS}
    </bdi>
  );
}
