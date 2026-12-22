// The QuickCar (car rental) case study's facts, shared by both languages. The
// words are in dictionaries/case-studies/car-rental.{en,ar}.json, keyed by the
// ids used here.
//
// Source: the project's own files. The prices are copied from rent-car.html,
// where each car's price is written three times; the fourth copy is in Firestore.

export const MAX_DAYS = 30;
export const VAT_RATE = 0.15;
export const PRICE_LIMITS = { min: 100, max: 6000, step: 10 };
export const CATEGORIES = ["all", "luxury", "eco", "suv", "offers"];

/**
 * The 14 cars of the catalogue, in its order. `price` is the one shown on the card.
 * `filterPrice` (used by the filter and the total) and `backPrice` (written on the
 * back of the card) are listed only where they differ from it.
 */
export const CARS = [
  { id: "CAMRY25", category: "eco", price: 430, shape: "sedan", paint: "#2b4270" },
  { id: "SCLASS", category: "luxury", price: 3480, shape: "limousine", paint: "#c6cad3" },
  { id: "ACCENT", category: "eco", price: 190, shape: "sedan", paint: "#676e78" },
  { id: "ARIZO", category: "offers", price: 259, was: 320, shape: "sedan", paint: "#c4232f" },
  { id: "RIO", category: "eco", price: 150, filterPrice: 17, shape: "sedan", paint: "#ddd22e" },
  { id: "I760", category: "luxury", price: 3170, shape: "limousine", paint: "#eceef1" },
  { id: "COROLLA", category: "eco", price: 280, shape: "sedan", paint: "#b3bac2" },
  { id: "E200", category: "luxury", price: 1450, shape: "limousine", paint: "#7b828c" },
  { id: "ELENTRA", category: "eco", price: 260, shape: "sedan", paint: "#eef0f3" },
  { id: "MAZDA6", category: "offers", price: 299, was: 360, shape: "sedan", paint: "#6c8599" },
  { id: "RAV4", category: "suv", price: 520, shape: "suv", paint: "#e4e6ea" },
  { id: "YUKON", category: "suv", price: 780, shape: "suv", paint: "#3a3e46" },
  { id: "TUCSON", category: "suv", price: 600, filterPrice: 650, shape: "suv", paint: "#35607a" },
  { id: "G63", category: "luxury", price: 5620, backPrice: 650, shape: "box", paint: "#2f56a8" },
];

export const carById = (id) => CARS.find((car) => car.id === id);

/** The catalogue's two filters, applied together as in the project's filterByPrice(). */
export const matchesFilters = (car, category, maxPrice) => (category === "all" || car.category === category) && car.price <= maxPrice;

const money = (value) => Math.round(value * 100) / 100;

/** The invoice's figures. The daily price already includes the 15% VAT. */
export function invoice(dailyPrice, days) {
  const total = money(dailyPrice * days);
  const beforeVat = money(total / (1 + VAT_RATE));
  return { days, dailyPrice, total, beforeVat, vat: money(total - beforeVat) };
}

/**
 * What the confirmation page does with the address it is opened with. It reads the
 * car's code and the days, and nothing else: the price comes from the database.
 * The days are checked with the same expression as in confirmation.js.
 */
export function readCheckoutAddress(query) {
  const params = new URLSearchParams(query);
  const carId = params.get("carId");
  const askedDays = params.get("days");
  let days = parseInt(askedDays, 10) || 1;
  if (days < 1 || days > MAX_DAYS) days = 1;

  const ignored = [...new Set(params.keys())].filter((name) => name !== "carId" && name !== "days");
  const car = carById(carId);
  const status = !carId ? "missing" : car ? "ok" : "unknown";
  return { status, carId, car, askedDays, days, daysChanged: askedDays !== String(days), ignored };
}

/** Ready-made attempts for the "trick the checkout" box. */
export const ATTEMPTS = [
  { id: "normal", query: "carId=CAMRY25&days=7" },
  { id: "days", query: "carId=CAMRY25&days=999" },
  { id: "price", query: "carId=SCLASS&days=3&price=1" },
  { id: "car", query: "carId=FERRARI&days=2" },
];

// --- One price, four copies --------------------------------------------------
export const PRICE_PLACES = ["front", "filter", "back", "store"];

/** The price written in each place. Firestore's copy was not checked, so it has none. */
export const priceCopies = (car) => ({
  front: car.price,
  filter: car.filterPrice ?? car.price,
  back: car.backPrice ?? car.price,
  store: null,
});

export const DRIFTED_CARS = CARS.filter((car) => new Set(Object.values(priceCopies(car)).filter((price) => price !== null)).size > 1);

// --- How the pages reach Firebase --------------------------------------------
export const STORES = ["auth", "users", "cars", "rentals", "contact"];

/** What each page reads or writes, all of it through the shared Firebase.js. */
export const PAGES = [
  { id: "signIn", stores: ["auth", "users"] },
  { id: "confirm", stores: ["auth", "users", "cars", "rentals"] },
  { id: "rentals", stores: ["auth", "users", "rentals"] },
  { id: "account", stores: ["auth", "users", "rentals"] },
  { id: "contact", stores: ["contact"] },
];

// --- Pictures ----------------------------------------------------------------
const shot = (name, width, height) => ({ src: `/case-studies/car-rental/${name}.webp`, width, height });

export const JOURNEY = [
  { id: "signIn", shot: shot("sign-in", 1400, 840) },
  { id: "browse", shot: shot("browse", 1400, 840) },
  { id: "receipt", shot: shot("receipt", 1092, 2200) },
  { id: "rentals", shot: shot("rentals", 1049, 1300) },
];

/** The findings of the review, each pinned to a part of the car (percent from its rear and its top). */
export const FINDINGS = [
  { id: "deletion", level: "serious", at: [83, 47] },
  { id: "folders", level: "serious", at: [24, 80], shot: shot("linux", 1230, 738) },
  { id: "signals", level: "minor", at: [95, 60], shot: shot("green-error", 1400, 840) },
  { id: "phone", level: "minor", at: [62, 35], shot: shot("phone", 900, 960) },
  { id: "identity", level: "serious", at: [9, 52] },
];

export const NEXT_STEPS = ["folders", "source", "rules", "deletion", "phone", "dates"];
export const NOT_BUILT = ["dates", "payment", "cancel", "admin"];

// --- The role ----------------------------------------------------------------
/** Turki's own estimate of his share of the work, in percent. */
export const SHARE = { from: 80, to: 90 };
export const ROLE_AREAS = ["catalogue", "invoice", "accounts", "firebase"];
