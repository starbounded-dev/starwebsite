import { ImageResponse } from "next/og";
import { connect, makeSky, type Star } from "@/lib/stars";

export const alt = "A night sky over the curve of a world, with the words: We make tools for building worlds.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const { dust, bright } = makeSky(1200, 630, [{ x0: 40, y0: 40, x1: 700, y1: 420 }]);
  const box = { x0: 790, y0: 90, x1: 1100, y1: 370 };
  const lines = connect(bright, box);
  const dot = (s: Star, fill: string, grow = 1) => `<circle cx="${s.x}" cy="${s.y}" r="${s.r * grow}" opacity="${s.alpha}" fill="${fill}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#0c1230"/><stop offset=".6" stop-color="#1a2566"/><stop offset="1" stop-color="#6f7fd6"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#s)"/>
    ${dust.map((s) => dot(s, "#dfe4ff")).join("")}${bright.map((s) => dot(s, "#ffffff", 1.4)).join("")}
    <g stroke="#f6d757" stroke-width="2" stroke-opacity=".7">${lines.map(([a, b]) => `<path d="M${bright[a].x} ${bright[a].y}L${bright[b].x} ${bright[b].y}"/>`).join("")}</g>
    ${[...new Set(lines.flat())].map((i) => dot({ ...bright[i], alpha: 1 }, "#f6d757", 2.4)).join("")}
    <path d="M${box.x0} ${box.y0 + 50}V${box.y0}h50M${box.x1} ${box.y1 - 50}V${box.y1}h-50" fill="none" stroke="#eef0fb" stroke-width="9"/>
    <circle cx="600" cy="2140" r="1626" fill="#b9c6ff"/><circle cx="600" cy="2143" r="1626" fill="#0c1230"/></svg>`;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", color: "#eef0fb" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={1200} height={630} src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", width: 660, padding: "60px 0 0 64px" }}>
          <div style={{ display: "flex", fontSize: 34 }}>Starbounded</div>
          <div style={{ display: "flex", marginTop: 56, fontSize: 76, lineHeight: 1.05, letterSpacing: -2 }}>We make tools for building worlds.</div>
        </div>
      </div>
    ),
    size,
  );
}
