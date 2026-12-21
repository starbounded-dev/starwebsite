import { ImageResponse } from "next/og";
import { inBox, RIM, stars, type Star } from "@/lib/sky";

export const alt = "A star chart where every star is a commit, with the words: We make tools for building worlds.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const radius = [3.5, 5.5, 8.5, 13];
const box = { x0: -430, y0: -860, x1: 330, y1: -320 };
const dots = (list: Star[], fill: string) =>
  `<g fill="${fill}">${list.map((s) => `<circle cx="${s.x}" cy="${s.y}" r="${radius[s.size]}"/>`).join("")}</g>`;

export default function Image() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1020 -1020 2040 2040" width="860" height="860">
    <defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="#070b20"/><stop offset=".55" stop-color="#141d4d"/><stop offset="1" stop-color="#33458f"/></linearGradient></defs>
    <circle r="${RIM}" fill="url(#f)" stroke="#6d78ad" stroke-width="3"/>
    ${dots(stars, "#dfe4ff")}${dots(inBox(box), "#f6d757")}
    <path d="M${box.x0} ${box.y0 + 110}V${box.y0}h110M${box.x1} ${box.y1 - 110}V${box.y1}h-110" fill="none" stroke="#eef0fb" stroke-width="18"/></svg>`;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0c1230", color: "#eef0fb" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={860} height={860} src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} style={{ position: "absolute", left: 520, top: -40 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 500, padding: "64px 0 64px 64px" }}>
          <div style={{ display: "flex", fontSize: 34 }}>Starbounded</div>
          <div style={{ display: "flex", fontSize: 66, lineHeight: 1.05, letterSpacing: -2 }}>We make tools for building worlds.</div>
        </div>
      </div>
    ),
    size,
  );
}
