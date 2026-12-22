"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";

import { CARS, CATEGORIES, MAX_DAYS, PRICE_LIMITS, invoice, matchesFilters } from "@/lib/caseStudies/carRental";
import { format } from "@/lib/i18n";
import { EASE, Reveal, SmallMotion, cardClass } from "../motionKit";
import CarArt from "./CarArt";

const amount = (value, digits = 0) => value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** A small, working version of the catalogue: filter, flip a card, change the days, confirm. */
export default function CatalogueDemo({ copy, names }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  const [category, setCategory] = useState("all");
  const [maxPrice, setMaxPrice] = useState(PRICE_LIMITS.max);
  // Until a card is pressed, the first car turns by itself to show how it works.
  const [picked, setPicked] = useState(null);
  const [days, setDays] = useState(3);
  const [reference, setReference] = useState(null);

  const shown = CARS.filter((car) => matchesFilters(car, category, maxPrice));
  const openId = picked ?? (seen ? CARS[0].id : null);
  const open = shown.find((car) => car.id === openId);

  const pick = (id) => {
    setPicked(id);
    setDays(3);
    setReference(null);
  };
  const changeDays = (step) => {
    setDays((current) => Math.min(MAX_DAYS, Math.max(1, current + step)));
    setReference(null);
  };

  return (
    <SmallMotion>
      <div ref={ref} className="grid items-start gap-6 lg:grid-cols-[1fr_19rem] lg:gap-8">
        <div>
          <Filters copy={copy} category={category} onCategory={setCategory} maxPrice={maxPrice} onMaxPrice={setMaxPrice} />
          <p aria-live="polite" className="mt-5 text-sm text-muted">
            {format(copy.count, { count: shown.length, total: CARS.length })}
          </p>

          <ul className="relative mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((car) => (
                <motion.li
                  key={car.id}
                  layout
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                >
                  <CarCard car={car} name={names[car.id]} copy={copy} open={car.id === open?.id} days={days} onOpen={() => pick(car.id)} onClose={() => pick("")} onDays={changeDays} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {shown.length === 0 && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-dashed border-white/20 p-8 text-center text-muted">
              {copy.empty}
            </motion.p>
          )}
        </div>

        <div className="lg:sticky lg:top-28">
          <Printer copy={copy} car={open} name={open && names[open.id]} days={days} reference={reference} onBook={() => setReference(String(Math.floor(1e9 + Math.random() * 9e9)))} onAgain={() => setReference(null)} />
          <p className="mt-4 text-center text-xs leading-relaxed text-white/60">{copy.note}</p>
        </div>
      </div>
    </SmallMotion>
  );
}

function Filters({ copy, category, onCategory, maxPrice, onMaxPrice }) {
  const filled = ((maxPrice - PRICE_LIMITS.min) / (PRICE_LIMITS.max - PRICE_LIMITS.min)) * 100;
  return (
    <Reveal className={`${cardClass} grid gap-6 md:grid-cols-[auto_1fr] md:gap-8 md:items-center`}>
      <div role="group" aria-label={copy.categoryLabel} className="flex flex-wrap gap-2">
        {CATEGORIES.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onCategory(id)}
            aria-pressed={category === id}
            className={`relative rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${category === id ? "border-transparent text-[#050a15]" : "border-white/15 text-white/75 hover:border-cyan/50 hover:text-cyan"}`}
          >
            {category === id && <motion.span layoutId="car-category" className="absolute inset-0 rounded-full bg-cyan" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
            <span className="relative">{copy.categories[id]}</span>
          </button>
        ))}
      </div>
      <label className="block">
        <span className="flex items-baseline justify-between gap-3 text-sm text-muted">
          {copy.priceLabel}
          <Price value={maxPrice} currency={copy.currency} className="font-bold text-white" />
        </span>
        <input
          type="range"
          min={PRICE_LIMITS.min}
          max={PRICE_LIMITS.max}
          step={PRICE_LIMITS.step}
          value={maxPrice}
          onChange={(event) => onMaxPrice(Number(event.target.value))}
          style={{ "--filled": `${filled}%` }}
          className="car-slider mt-3 w-full"
        />
      </label>
    </Reveal>
  );
}

function Price({ value, currency, digits = 0, className = "" }) {
  return (
    <span className={`inline-flex items-baseline gap-1 whitespace-nowrap ${className}`}>
      <bdi dir="ltr" className="tabular-nums">
        {amount(value, digits)}
      </bdi>
      <span className="text-[0.75em] font-semibold opacity-75">{currency}</span>
    </span>
  );
}

/** Two faces, back to back, that turn together, as in the project's own CSS. */
function CarCard({ car, name, copy, open, days, onOpen, onClose, onDays }) {
  const dayButton = "grid h-9 w-9 place-items-center rounded-lg border border-white/20 text-lg font-bold text-white transition-colors hover:border-cyan hover:text-cyan disabled:opacity-35 disabled:hover:border-white/20 disabled:hover:text-white";
  return (
    <div className="h-44 [perspective:900px]">
      <motion.div
        initial={false}
        animate={{ rotateY: open ? 180 : 0 }}
        transition={{ duration: 0.65, ease: EASE }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        <button
          type="button"
          inert={open}
          onClick={onOpen}
          aria-label={format(copy.openCar, { car: name })}
          className="group absolute inset-0 flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0e1829] p-3 text-start transition-colors [backface-visibility:hidden] hover:border-cyan/60"
        >
          <span className="flex flex-1 items-center">
            <CarArt shape={car.shape} paint={car.paint} className="w-full transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 rtl:-scale-x-100 rtl:group-hover:-scale-x-105" />
          </span>
          <span className="mt-2 block truncate text-sm font-semibold text-white">
            <bdi>{name}</bdi>
          </span>
          <span className="flex flex-wrap items-baseline gap-x-2">
            <Price value={car.price} currency={copy.currency} className="text-base font-bold text-cyan" />
            {car.was && <span className="text-[11px] text-white/55">{format(copy.was, { price: car.was })}</span>}
          </span>
        </button>

        <div
          inert={!open}
          className="absolute inset-0 flex flex-col justify-between rounded-xl border border-cyan/60 bg-[color-mix(in_srgb,var(--accent-cyan)_12%,#0b1322)] p-3 [backface-visibility:hidden] [transform:rotateY(180deg)]"
        >
          <p className="truncate text-sm font-bold text-white">
            <bdi>{name}</bdi>
          </p>
          <div>
            <p className="text-xs text-muted">{copy.days}</p>
            <div className="mt-1 flex items-center justify-between">
              <button type="button" onClick={() => onDays(-1)} disabled={days <= 1} aria-label={copy.removeDay} className={dayButton}>
                −
              </button>
              <span aria-live="polite" className="text-xl font-bold tabular-nums text-white">
                {days}
              </span>
              <button type="button" onClick={() => onDays(1)} disabled={days >= MAX_DAYS} aria-label={copy.addDay} className={dayButton}>
                +
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <Price value={car.price * days} currency={copy.currency} className="font-bold text-cyan" />
            <button type="button" onClick={onClose} className="rounded px-1 py-1 text-xs font-semibold text-white/75 underline-offset-4 transition-colors hover:text-cyan hover:underline">
              {copy.closeCar}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/** The invoice comes out of a printer slot, and a stamp lands on it when the booking is confirmed. */
function Printer({ copy, car, name, days, reference, onBook, onAgain }) {
  const bill = car && invoice(car.price, days);
  const rows = bill && [
    [copy.car, <bdi key="car">{name}</bdi>],
    [copy.dailyPrice, <Price key="daily" value={car.price} currency={copy.currency} digits={2} />],
    [copy.days, <span key="days" className="tabular-nums">{days}</span>],
    [copy.beforeVat, <Price key="before" value={bill.beforeVat} currency={copy.currency} digits={2} />],
    [copy.vat, <Price key="vat" value={bill.vat} currency={copy.currency} digits={2} />],
  ];

  return (
    <div className="mx-auto max-w-[19rem]">
      <div aria-hidden="true" className="relative z-10 flex h-9 items-center justify-between rounded-lg border border-white/15 bg-[#141d2d] px-4">
        <span className="h-1.5 w-2/3 rounded-full bg-black shadow-[inset_0_1px_2px_rgb(0_0_0)]" />
        <span className={`h-2 w-2 rounded-full transition-colors duration-300 ${car ? "bg-cyan" : "bg-white/25"}`} />
      </div>
      <div className="-mt-3 min-h-[24rem] overflow-hidden px-3 pb-3">
        <AnimatePresence mode="wait" initial={false}>
          {car ? (
            <motion.section
              key={car.id}
              aria-label={copy.receiptTitle}
              initial={{ y: "-102%" }}
              animate={{ y: 0 }}
              exit={{ y: "14%", opacity: 0, rotate: 3, transition: { duration: 0.25 } }}
              transition={{ duration: 0.95, ease: [0.3, 0.7, 0.4, 1] }}
              className="car-receipt relative bg-[#f6f7f2] px-5 pb-9 pt-8 text-[#141a24]"
            >
              <h3 className="text-center text-base font-bold">{copy.receiptTitle}</h3>
              <CarArt shape={car.shape} paint={car.paint} className="mx-auto mt-3 w-36 rtl:-scale-x-100" />
              <dl className="mt-4 space-y-2 border-t border-dashed border-black/30 pt-4 text-sm">
                {rows.map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3">
                    <dt className="text-black/65">{label}</dt>
                    <dd className="text-end font-semibold">{value}</dd>
                  </div>
                ))}
                <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-black/30 pt-3 text-base">
                  <dt className="font-bold">{copy.total}</dt>
                  <dd>
                    <motion.span key={bill.total} initial={{ scale: 1.18 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14 }} className="inline-block text-lg font-extrabold">
                      <Price value={bill.total} currency={copy.currency} digits={2} />
                    </motion.span>
                  </dd>
                </div>
              </dl>

              <div aria-live="polite" className="mt-5 min-h-[3.25rem] text-center">
                {reference ? (
                  <>
                    <p className="text-xs text-black/65">{copy.reference}</p>
                    <p dir="ltr" className="font-mono text-base font-bold tracking-widest">
                      {reference}
                    </p>
                    <button type="button" onClick={onAgain} className="mt-1 text-xs font-semibold text-black/70 underline underline-offset-4 hover:text-black">
                      {copy.again}
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={onBook} className="w-full rounded-lg bg-[#141a24] px-4 py-3 text-sm font-bold text-white transition-all hover:bg-black active:scale-95">
                    {copy.book}
                  </button>
                )}
              </div>
              {reference && (
                <motion.p
                  aria-hidden="true"
                  initial={{ scale: 2.6, opacity: 0, rotate: -30 }}
                  animate={{ scale: 1, opacity: 1, rotate: -14 }}
                  transition={{ type: "spring", stiffness: 420, damping: 20 }}
                  className="pointer-events-none absolute start-[22%] top-[12.5rem] rounded-lg border-4 border-[#0f8a4b] bg-[#f6f7f2]/60 px-4 py-1 text-3xl font-black text-[#0f8a4b]"
                >
                  {copy.booked}
                </motion.p>
              )}
            </motion.section>
          ) : (
            <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-6 pt-24 text-center text-sm leading-relaxed text-white/60">
              {copy.receiptEmpty}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
