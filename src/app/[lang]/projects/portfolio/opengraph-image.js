import { ImageResponse } from "next/og";

import { LOCALES } from "@/lib/i18n";

// The link-preview image for this site's own case study: a plain page, half covered by today's design.
export const alt = "From a simple page to a 3D city, a case study by Turki Aloufi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#ffffff", color: "#000000", fontFamily: "serif" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: 48 }}>
          <div style={{ display: "flex", fontSize: 50, fontWeight: 700 }}>Turki Aloufi</div>
          <div style={{ display: "flex", fontSize: 26, marginTop: 12 }}>Software Engineer</div>
          <div style={{ display: "flex", width: 400, height: 2, background: "#8a8a8a", margin: "26px 0" }} />
          {["Munset", "QuickCar", "This website"].map((name) => (
            <div key={name} style={{ display: "flex", fontSize: 28, marginBottom: 14, color: "#0000ee", textDecoration: "underline" }}>
              {name}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 400, top: -340, width: 1310, height: 1310, borderRadius: 655, display: "flex", background: "#050A15", border: "8px solid #00D5EE" }} />
        <div style={{ position: "absolute", left: 510, top: 0, width: 640, height: 630, display: "flex", flexDirection: "column", justifyContent: "center", color: "#F8FAFC", fontFamily: "sans-serif" }}>
          <div style={{ display: "flex", fontSize: 66, fontWeight: 700, lineHeight: 1.15 }}>From a simple page to a 3D city</div>
          <div style={{ display: "flex", fontSize: 30, marginTop: 24, color: "#94A3B8" }}>How I built this site, and how AI helped</div>
        </div>
      </div>
    ),
    size
  );
}
