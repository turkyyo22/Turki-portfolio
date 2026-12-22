import { ImageResponse } from "next/og";

import { CAR_SHAPES, CAR_VIEW_BOX, WHEEL_RADIUS } from "@/components/caseStudy/quickcar/carShapes";
import { LOCALES } from "@/lib/i18n";

// The link-preview image for the QuickCar case study: the car on its road and one line of text.
export const alt = "QuickCar, a case study by Turki Aloufi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const { body, glass, wheels, lamp, tail } = CAR_SHAPES.sedan;
const LANE_MARKS = [0, 1, 2, 3, 4, 5, 6];

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          background: "linear-gradient(#050A15 45%, #0a2c38 76%, #101826 76%, #070b13)",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 58, fontWeight: 700 }}>From picking a car to the invoice</div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 16, color: "#94A3B8" }}>QuickCar · A case study by Turki Aloufi</div>
        <svg width="620" height="238" viewBox={CAR_VIEW_BOX} style={{ marginTop: 40 }}>
          <path d={body} fill="#00D5EE" />
          <path d="M14 68 H247 V74 C247 77 245 78 243 78 H17 C14 78 13 76 13 74 Z" fill="#05080d" fillOpacity="0.5" />
          {glass.map((d) => (
            <path key={d} d={d} fill="#0f1826" />
          ))}
          <path d={lamp} fill="#fffbe6" />
          <path d={tail} fill="#ff4d5e" />
          {wheels.map((x) => (
            <g key={x}>
              <circle cx={x} cy="78" r={WHEEL_RADIUS + 3} fill="#05080d" />
              <circle cx={x} cy="78" r={WHEEL_RADIUS - 6} fill="#c5cdd8" />
              <circle cx={x} cy="78" r="4" fill="#1c222c" />
            </g>
          ))}
        </svg>
        <div style={{ display: "flex", gap: 70, marginTop: 26, marginBottom: 46 }}>
          {LANE_MARKS.map((mark) => (
            <div key={mark} style={{ width: 110, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.5)" }} />
          ))}
        </div>
      </div>
    ),
    size
  );
}
