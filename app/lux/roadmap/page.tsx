import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import { NightSky } from "@/components/NightSky";
import { Roadmap } from "@/components/Roadmap";
import { loadRoadmap } from "@/lib/github-roadmap";
import { luxMetadata } from "@/lib/metadata";
import { formatDate, RELEASE } from "@/lib/roadmap";

export const revalidate = 300;

export const metadata: Metadata = luxMetadata(
  "LuxEngine roadmap",
  `What we want in LuxEngine ${RELEASE}, what’s being worked on and what has shipped, read from the public project board.`,
  "/lux/roadmap",
);

export default async function RoadmapPage() {
  const { data: roadmap, source } = await loadRoadmap();
  const { board, releaseCounts, syncedAt } = roadmap;
  return (
    <>
      <Nav current="/lux/roadmap" />
      <main id="main-content">
        <NightSky className="band">
        <div className="wrap lux-head">
          <h1 data-quiet>The road to {RELEASE}</h1>
          <div>
            <p data-quiet>
              Someone new to LuxEngine should be able to download one zip,
              install the .NET SDK, and make and export a small 3D or 2D game
              on Windows or Linux. That means an animated character in a lit
              level, a menu and HUD, sound, saved progress and controls you can
              rebind.
            </p>
            <a href={board.url} className="text-link">
              Open the project board <Arrow diagonal />
            </a>
          </div>
        </div>
        </NightSky>
        <div className="wrap roadmap-page">
        <p className="board-sync">
          {releaseCounts.issues} issues in the {RELEASE} milestone:{" "}
          {releaseCounts.mustHaves} must-haves, {releaseCounts.wanted} wanted,{" "}
          {releaseCounts.cuts} removals.{" "}
          {source === "github" ? "Updated from GitHub" : "Saved board copy from"}{" "}
          <time dateTime={syncedAt}>{formatDate(syncedAt)}</time>.
        </p>
        {source === "saved" ? (
          <p className="board-sync board-unavailable" role="status">
            Live roadmap data is unavailable right now. This saved copy stays
            here until the connection returns. Check the{" "}
            <a href={board.url}>project board on GitHub</a> for the latest status.
          </p>
        ) : null}
        <Roadmap data={roadmap} />
        </div>
      </main>
      <Footer />
    </>
  );
}
