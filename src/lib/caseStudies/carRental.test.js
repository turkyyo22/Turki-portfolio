import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { CAR_SHAPES } from "@/components/caseStudy/quickcar/carShapes";
import ar from "../../../dictionaries/case-studies/car-rental.ar.json";
import en from "../../../dictionaries/case-studies/car-rental.en.json";
import {
  ATTEMPTS,
  CARS,
  CATEGORIES,
  DRIFTED_CARS,
  FINDINGS,
  JOURNEY,
  NEXT_STEPS,
  NOT_BUILT,
  PAGES,
  PRICE_LIMITS,
  PRICE_PLACES,
  ROLE_AREAS,
  STORES,
  invoice,
  matchesFilters,
  readCheckoutAddress,
} from "./carRental";
import { expectNamed, expectSameTexts } from "./testing";

const ids = (list) => list.map(({ id }) => id);

describe("the case study's text", () => {
  it("has the same texts and placeholders in both languages", () => {
    expectSameTexts(en, ar);
  });

  it.each([
    ["en", en],
    ["ar", ar],
  ])("names everything the page draws (%s)", (_, copy) => {
    expectNamed(copy.cars, ids(CARS));
    expectNamed(copy.journey.stops, ids(JOURNEY));
    expectNamed(copy.try.categories, CATEGORIES);
    expectNamed(copy.system.pages, ids(PAGES));
    expectNamed(copy.system.stores, STORES);
    expectNamed(copy.system.attempts, ids(ATTEMPTS));
    expectNamed(copy.price.places, PRICE_PLACES);
    expectNamed(copy.price.effects, ids(DRIFTED_CARS));
    expectNamed(copy.inspection.items, ids(FINDINGS));
    expectNamed(copy.role.areas, ROLE_AREAS);
    expectNamed(copy.next.steps, NEXT_STEPS);
    expectNamed(copy.next.notBuilt, NOT_BUILT);
  });
});

describe("the catalogue", () => {
  it("has 14 different cars that can all be drawn, filtered and shown", () => {
    expect(new Set(ids(CARS)).size).toBe(14);
    for (const car of CARS) {
      expect(CAR_SHAPES[car.shape], car.id).toBeDefined();
      expect(CATEGORIES, car.id).toContain(car.category);
    }
    expect(CARS.filter((car) => matchesFilters(car, "all", PRICE_LIMITS.max))).toHaveLength(14);
  });

  it("applies the category and the price together, as in the screenshot", () => {
    const luxury = CARS.filter((car) => matchesFilters(car, "luxury", 3200));
    expect(ids(luxury)).toEqual(["I760", "E200"]);
  });

  it("finds the three cars whose prices drifted apart", () => {
    expect(ids(DRIFTED_CARS)).toEqual(["RIO", "TUCSON", "G63"]);
  });
});

describe("the invoice", () => {
  it("takes 15% VAT out of the price, matching the project's saved figures", () => {
    expect(invoice(430, 7)).toMatchObject({ total: 3010, beforeVat: 2617.39, vat: 392.61 });
  });
});

describe("the checkout's address", () => {
  it("accepts a known car and 1 to 30 days", () => {
    expect(readCheckoutAddress("carId=CAMRY25&days=7")).toMatchObject({ status: "ok", days: 7, daysChanged: false, ignored: [] });
    expect(readCheckoutAddress("carId=CAMRY25&days=30").days).toBe(30);
  });

  it.each(["999", "31", "0", "-3", "abc", ""])("goes back to one day for days=%s", (days) => {
    expect(readCheckoutAddress(`carId=CAMRY25&days=${days}`)).toMatchObject({ days: 1, daysChanged: true });
  });

  it("ignores a price in the link", () => {
    const result = readCheckoutAddress("carId=SCLASS&days=3&price=1");
    expect(result.ignored).toEqual(["price"]);
    expect(result.car.price).toBe(3480);
  });

  it("stops at an unknown car or none", () => {
    expect(readCheckoutAddress("carId=FERRARI&days=2").status).toBe("unknown");
    expect(readCheckoutAddress("days=2").status).toBe("missing");
    expect(readCheckoutAddress("").status).toBe("missing");
  });
});

describe("the pictures and pins", () => {
  it("has a file for every picture", () => {
    for (const { id, shot } of [...JOURNEY, ...FINDINGS]) {
      if (shot) expect(existsSync(new URL(`../../../public${shot.src}`, import.meta.url)), id).toBe(true);
    }
  });

  it("pins every finding inside the car, and only to services that exist", () => {
    for (const { id, at } of FINDINGS) for (const percent of at) expect(percent > 0 && percent < 100, id).toBe(true);
    for (const { id, stores } of PAGES) for (const store of stores) expect(STORES, id).toContain(store);
  });
});
