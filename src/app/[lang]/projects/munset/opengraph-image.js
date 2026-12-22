import { ImageResponse } from "next/og";

import { LOGO_PARTS, LOGO_VIEW_BOX, LOGO_WAVES } from "@/components/caseStudy/munsetLogoPaths";
import { LOCALES } from "@/lib/i18n";

// The link-preview image for the Munset case study: the app's logo and one line of text.
export const alt = "Munset, a case study by Turki Aloufi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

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
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 38%, rgba(10,191,194,0.32), transparent 52%), #050A15",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
        }}
      >
        <svg width="560" height="296" viewBox={LOGO_VIEW_BOX} fill="#F8FAFC" fillRule="evenodd">
          {[...Object.values(LOGO_PARTS), ...LOGO_WAVES].map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <div style={{ display: "flex", fontSize: 54, fontWeight: 700, marginTop: 44 }}>From a conversation to daily steps</div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 18, color: "#94A3B8" }}>Munset · A case study by Turki Aloufi</div>
      </div>
    ),
    size
  );
}
