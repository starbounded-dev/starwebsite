import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { ScenePreview } from "@/components/ScenePreview";
import { Roadmap } from "@/components/Roadmap";
import { SetupGuide } from "@/components/SetupGuide";
import { luxReleasesUrl, luxRepoUrl, luxSourceUrl } from "@/lib/navigation";
import { loadRoadmap } from "@/lib/github-roadmap";
import { RELEASE, formatDate } from "@/lib/roadmap";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "LuxEngine",
  description:
    "My open-source 3D game engine and editor for Windows and Linux. I wrote it in C++20. It renders with Vulkan today, and DirectX 12 is planned.",
};

const specs = [
  { term: "Language", detail: "C++20" },
  { term: "Graphics", detail: "Vulkan today, DirectX 12 planned" },
  { term: "Platforms", detail: "Windows, Linux" },
  { term: "License", detail: "Apache-2.0" },
  { term: "Status", detail: "In development" },
];

// Rendering details come from documentation/docs/rendering.md.
const rendering = [
  { term: "Graphics API", detail: "Vulkan through NVIDIA NRI. The Direct3D backends aren’t built yet." },
  { term: "Bloom", detail: "FFT convolution with a configurable glare kernel." },
  { term: "Lighting", detail: "Deferred PBR. Point and spot lights are culled per froxel cluster." },
  { term: "Area lights", detail: "Linearly Transformed Cosines (LTC) for 4 shapes: rect, disk, sphere, and tube." },
  { term: "Sun shadows", detail: "Cascaded shadow maps. 2K by default." },
  { term: "Ambient occlusion", detail: "Ground-truth ambient occlusion (GTAO), with a temporal pass and a denoiser." },
  { term: "Reflections", detail: "Screen-space reflections (SSR) using hierarchical depth." },
  { term: "Anti-aliasing", detail: "Subpixel Morphological Anti-Aliasing (SMAA)." },
  { term: "Exposure", detail: "4 modes: manual, EV100, physical camera, or histogram auto-exposure." },
  { term: "Tone mapping", detail: "ACES or AgX." },
  { term: "Render graph", detail: "Reuses scratch resources and skips disabled passes." },
];

const systems = [
  { term: "Soundwave", detail: "Material-based sound transmission, reflection and doorway paths, and GPU reverb rays." },
  { term: "Mixer", detail: "miniaudio playback. Up to 8 effects per bus." },
  { term: "Physics", detail: "Jolt for 3D, with a character controller and cached mesh colliders. Box2D for 2D, with box and circle colliders." },
  { term: "Scripting", detail: "C# on .NET 10 via Coral, with hot reload and attribute-driven inspectors." },
  { term: "Editor", detail: "Docking ImGui panels, gizmos, snapshot undo, a material editor, and a profiler." },
  { term: "Animation", detail: "Skinned glTF and FBX models with cross-fades, root motion, and a state-machine graph. Windows only so far." },
  { term: "Game UI", detail: "Screen-space canvases with anchors and layout, buttons, sliders, and keyboard and gamepad navigation." },
  { term: "Particles", detail: "CPU particles with bursts, curves over life, and flipbooks. Each system is one instanced draw." },
  { term: "Scenes", detail: "EnTT scenes saved as YAML. Prefab variants keep per-component overrides." },
  { term: "Export", detail: "Binary asset and shader packs. Lux-Runtime runs them outside the editor." },
];

export default async function LuxPage() {
  const { data: roadmap, source } = await loadRoadmap();
  const { board, releaseCounts, syncedAt } = roadmap;
  return (
    <>
      <Nav engine />
      <main id="main-content" data-product="lux">
        <section className="wrap product-hero" id="overview">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/#work">Work</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">LuxEngine</span>
          </nav>
          <div className="product-title">
            <Image
              src="/luxengine-logo.png"
              alt=""
              width={208}
              height={208}
            />
            <h1>LuxEngine</h1>
          </div>
          <div className="product-pitch">
            <p className="lede">
              My open-source 3D game engine and editor, written in C++20. I
              use it to experiment with rendering, physics, and sound.
            </p>
            <div className="button-row">
              <a href={luxReleasesUrl} className="button button-primary">
                Download a pre-release <Arrow diagonal />
              </a>
              <a href={luxSourceUrl} className="text-link">
                View the source <Arrow diagonal />
              </a>
              <a href="#setup" className="text-link">
                Build from source <Arrow />
              </a>
            </div>
          </div>
          <dl className="spec-strip">
            {specs.map((spec) => (
              <div key={spec.term}>
                <dt>{spec.term}</dt>
                <dd>{spec.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap product-gallery" id="screenshots">
          <ScenePreview />
        </section>

        <section className="wrap section" id="inside">
          <div className="section-head">
            <h2>What works today</h2>
          </div>
          <div className="feature-group">
            <h3>Renderer</h3>
            <dl className="inside-grid">
              {rendering.map(({ term, detail }) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="feature-group">
            <h3>Engine and editor</h3>
            <dl className="inside-grid">
              {systems.map(({ term, detail }) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="inside-note">
            <p>
              Not there yet: networking, AI navigation, and terrain, which is
              still on a branch. Skeletal animation isn’t verified on Linux,
              game UI is screen space only, and particles run on the CPU.
            </p>
            <a
              href={`${luxRepoUrl}/blob/dev/README.md#what-works-today`}
              className="text-link"
            >
              Read the full status <Arrow diagonal />
            </a>
          </div>
        </section>

        <section className="band" id="roadmap">
          <div className="wrap section">
            <div className="section-head board-head">
              <div>
                <h2>My plan for {RELEASE}</h2>
                <p>
                  For {RELEASE}, I want someone new to LuxEngine to be able to
                  download one zip, install the .NET SDK, and make and export
                  a small 3D or 2D game on Windows or Linux. That means an
                  animated character in a lit level, a menu and HUD, sound,
                  saved progress, and controls you can rebind.
                </p>
                <p className="board-sync">
                  {releaseCounts.issues} issues in the {RELEASE} milestone:{" "}
                  {releaseCounts.mustHaves} must-haves, {releaseCounts.wanted}{" "}
                  wanted, {releaseCounts.cuts} removals. {source === "github" ? "Updated from GitHub" : "Saved board copy from"}{" "}
                  <time dateTime={syncedAt}>{formatDate(syncedAt)}</time>.
                </p>
                {source === "saved" ? (
                  <p className="board-sync board-unavailable" role="status">
                    Live roadmap data is unavailable right now. This saved
                    copy stays here until the connection returns. Check the{" "}
                    <a href={board.url}>project board on GitHub</a> for the latest status.
                  </p>
                ) : null}
              </div>
              <a href={board.url} className="text-link">
                Open the project board <Arrow diagonal />
              </a>
            </div>
            <Roadmap data={roadmap} />
          </div>
        </section>

        <section className="wrap section split" id="setup">
          <div className="split-copy">
            <h2>Build LuxEngine</h2>
            <p className="lede">
              You can build the editor from source on Windows or Linux. To
              try a prebuilt version, see the{" "}
              <a className="underline underline-offset-4" href={luxReleasesUrl}>
                pre-releases on GitHub
              </a>.
            </p>
            <h3 className="platform-heading">Windows prerequisites</h3>
            <ul className="requirements" role="list">
              <li>Git and Git LFS</li>
              <li>Visual Studio 2022 or 2026</li>
              <li>Python 3.9+</li>
              <li>Vulkan SDK 1.4.335</li>
              <li>.NET SDK 10</li>
            </ul>
            <div className="split-links">
              <a href="/docs/getting-started.html" className="text-link">
                Windows build guide <Arrow />
              </a>
              <a href="/docs/getting-started.html#linux" className="text-link">
                Linux requirements and build steps <Arrow />
              </a>
            </div>
          </div>
          <SetupGuide />
        </section>

        <div className="wrap project-feedback">
          <p>
            If you hit a bug, a small scene that reproduces it helps me figure
            out what went wrong.
          </p>
          <a href={`${luxRepoUrl}/issues`} className="text-link">
            Report a bug <Arrow diagonal />
          </a>
        </div>
      </main>
      <Footer />
    </>
  );
}
