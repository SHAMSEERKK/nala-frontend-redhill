import type { CSSProperties } from "react";
import { ImageResponse } from "next/og";
import { bylinePaths, emblemPaths, rulePaths, viewBoxes, wordmarkPaths } from "@/components/logo-paths";

export const alt = "NALA by Joshua Tree — Indian Restaurant & Pub, Earlswood, Redhill";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const gold = "#b4a37e";
const night = "#171d15"; // forest-night

// Share image for every page: the NALA logo in gold inside the site's royal double frame,
// with diamond markers at the corners (as on the booking box).
export default function OpengraphImage() {
  const diamond = (position: CSSProperties) => (
    <div style={{ position: "absolute", width: 14, height: 14, background: gold, transform: "rotate(45deg)", ...position }} />
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          background: night,
        }}
      >
        <div style={{ position: "absolute", top: 40, left: 40, right: 40, bottom: 40, display: "flex", border: "2px solid rgba(180,163,126,0.5)" }} />
        <div style={{ position: "absolute", top: 52, left: 52, right: 52, bottom: 52, display: "flex", border: "1px solid rgba(180,163,126,0.2)" }} />
        {diamond({ top: 34, left: 34 })}
        {diamond({ top: 34, right: 34 })}
        {diamond({ bottom: 34, left: 34 })}
        {diamond({ bottom: 34, right: 34 })}

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <svg viewBox={viewBoxes.full} width={420} height={341} fill={gold}>
            {emblemPaths.map((d, i) => (
              <path key={`e${i}`} d={d} />
            ))}
            <g fillRule="evenodd">
              {rulePaths.map((d, i) => (
                <path key={`r${i}`} d={d} />
              ))}
            </g>
            {wordmarkPaths.map((d, i) => (
              <path key={`w${i}`} d={d} />
            ))}
            {bylinePaths.map((d, i) => (
              <path key={`b${i}`} d={d} fillRule="evenodd" />
            ))}
          </svg>
          <div style={{ marginTop: 32, fontSize: 26, letterSpacing: 12, color: gold, textTransform: "uppercase" }}>
            Indian Restaurant &amp; Pub
          </div>
        </div>
      </div>
    ),
    size,
  );
}
