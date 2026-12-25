import { Readex_Pro, Tajawal } from "next/font/google";

/** The Arabic pages' text. */
export const arabic = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

// The small labels (section names, dates, the footer), in both languages. Not
// preloaded: the browser fetches only the alphabet the page uses.
export const label = Readex_Pro({
  subsets: ["arabic", "latin"],
  variable: "--font-label",
  display: "swap",
  preload: false,
});
