import { ImageResponse } from "next/og";
import { emblemPaths, viewBoxes } from "@/components/logo-paths";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home-screen icon on Apple devices: the NALA horseman in gold on forest-night.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#171d15" }}>
        <svg viewBox={viewBoxes.emblem} width={99} height={132} fill="#b4a37e">
          {emblemPaths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </svg>
      </div>
    ),
    size,
  );
}
