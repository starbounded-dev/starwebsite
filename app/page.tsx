import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Bounds } from "@/components/Bounds";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import {
  contactEmail,
  luxReleasesUrl,
  luxRepoUrl,
  luxSourceUrl,
} from "@/lib/navigation";

// Counted from the engine's dev tree at this revision. The file counts cover
// Core/Source and Editor/Source (.cpp, .h, .hpp), and Editor/Resources/Shaders
// (.glsl and .hlsl), respectively. Vendored code and shader headers are excluded.
// If you recount, change the revision, the date and the numbers together.
const statsRevision = "b613aa269e8f2555b74132cf926396a623c63c29";
const statsDate = { iso: "2026-12-04", label: "Dec 4, 2026" };

type Detail = { term: string; detail: string };

// Each detail comes from the "What works today" section of the LuxEngine
// README on dev, or from documentation/docs.
const renderer: Detail[] = [
  { term: "Bloom", detail: "FFT convolution with an adjustable glare kernel." },
  {
    term: "Lights",
    detail: "Point and spot lights are culled per froxel cluster before shading.",
  },
  { term: "Sun shadows", detail: "Cascaded shadow maps, 2K by default." },
  {
    term: "Ambient occlusion",
    detail: "GTAO, with a temporal pass and a denoiser.",
  },
  {
    term: "Reflections",
    detail: "Screen-space reflections traced against a hierarchical depth buffer.",
  },
  {
    term: "Render graph",
    detail: "Passes for a feature I turn off are skipped, and scratch resources are reused between passes.",
  },
];

const editor: Detail[] = [
  {
    term: "Undo",
    detail: "Undo and redo restore scene snapshots, listed in a History panel.",
  },
  {
    term: "Prefabs",
    detail: "Variants keep their per-component overrides. I can revert or apply each one.",
  },
  { term: "Scenes", detail: "EnTT entities, saved as YAML." },
  {
    term: "Export",
    detail: "Assets and shaders go into binary packs. Lux-Runtime plays them without the editor.",
  },
];

const physics: Detail[] = [
  {
    term: "3D",
    detail: "Jolt rigid bodies with box, sphere, capsule, mesh and compound colliders, plus a character controller.",
  },
  { term: "2D", detail: "Box2D rigid bodies with box and circle colliders." },
  {
    term: "Queries",
    detail: "Rays, shape casts and overlaps filtered by physics layer, callable from C#.",
  },
];

const scripting: Detail[] = [
  {
    term: "Runtime",
    detail: "C# on .NET 10, hosted through Coral. Scripts hot reload while the editor runs.",
  },
  {
    term: "Inspectors",
    detail: "[Range], [Header] and [Tooltip] attributes shape each script’s inspector.",
  },
  {
    term: "Beam",
    detail: "My in-editor code editor builds C# with Ctrl+Shift+B and marks compiler errors in place.",
  },
  {
    term: "Not there yet",
    detail: "Input actions, a save-game API, joints and navigation.",
  },
];

const audio: Detail[] = [
  {
    term: "Playback",
    detail: "miniaudio, with Sounds built as node trees in the editor and a mixer with buses and effects.",
  },
  {
    term: "Occlusion",
    detail: "Soundwave costs each wall by how much sound its material transmits.",
  },
  {
    term: "Paths",
    detail: "Sound reaches the listener around corners and through doorways.",
  },
  {
    term: "Reverb",
    detail: "Rays from the listener measure the room on the GPU, with a CPU fallback.",
  },
];

function Details({ items }: { items: Detail[] }) {
  return (
    <dl className="work-details">
      {items.map(({ term, detail }) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

function Capture({
  src,
  alt,
  caption,
  width = 3840,
  sizes = "(max-width: 900px) calc(100vw - 40px), 720px",
}: {
  src: string;
  alt: string;
  caption: string;
  width?: number;
  sizes?: string;
}) {
  return (
    <figure className="work-capture">
      <div className="work-shot">
        <Image src={src} alt={alt} width={width} height={2088} sizes={sizes} />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function System({
  id,
  title,
  intro,
  details,
  link,
  capture,
  flip = false,
}: {
  id: string;
  title: string;
  intro: ReactNode;
  details: Detail[];
  link?: { href: string; label: string };
  capture?: ReactNode;
  flip?: boolean;
}) {
  return (
    <article
      className="work-system"
      data-flip={flip ? "" : undefined}
      data-text-only={capture ? undefined : ""}
      aria-labelledby={id}
    >
      <div className="work-system-copy">
        <h3 id={id}>{title}</h3>
        <p>{intro}</p>
        <Details items={details} />
        {link ? (
          <a href={link.href} className="text-link">
            {link.label} <Arrow />
          </a>
        ) : null}
      </div>
      {capture}
    </article>
  );
}

const testScenes = [
  {
    src: "/images/lux-material-field.webp",
    alt: "Textured boxes, spheres, and cylinders spread across a field under an evening sky",
    caption: "Material field. 6,000 meshes share 128 materials while the camera flies past.",
    width: 3839,
  },
  {
    src: "/images/lux-many-lights.webp",
    alt: "Rows of dark cubes lit by pools of colored light",
    caption: "ManyLights. Hundreds of point lights, culled per cluster before shading.",
    width: 3839,
  },
  {
    src: "/images/lux-low-sun.webp",
    alt: "Pillars and a glowing sphere casting long shadows across a pale floor",
    caption: "LowSun. Long shadows from pillars stretch across the floor toward the camera.",
  },
  {
    src: "/images/lux-material-showcase.webp",
    alt: "Two rows of spheres in different materials casting shadows on a gray floor",
    caption:
      "MaterialShowcase. One sphere per material feature, from triplanar mapping to sheen and clear coat.",
  },
];

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main-content">
        <section className="wrap home-hero" aria-labelledby="home-title">
          <div className="home-intro">
            <p className="home-kicker">Starbounded is my software portfolio.</p>
            <h1 id="home-title">
              I built LuxEngine, my own 3D game engine and editor.
            </h1>
            <p className="home-lede">
              It’s open source and written in C++20. It renders with Vulkan
              today, and DirectX 12 is planned. It runs on Windows and Linux.
            </p>
            <div className="button-row home-actions">
              <Link href="/lux" className="button button-primary">
                View the project <Arrow />
              </Link>
              <a href={luxSourceUrl} className="text-link">
                View the source <Arrow diagonal />
              </a>
              <a href={luxReleasesUrl} className="text-link">
                Download a pre-release <Arrow diagonal />
              </a>
            </div>
          </div>
          <figure className="home-capture">
            <div className="home-frame">
              <Bounds />
              <Link
                href="/lux#screenshots"
                className="work-shot"
                aria-label="Browse LuxEngine screenshots"
              >
                <Image
                  src="/images/lux-hero.webp"
                  alt="The LuxEngine editor playing the Benchmark scene: Sponza’s sunlit vaults in the game view, beside the scene hierarchy, content browser, and renderer settings"
                  width={2560}
                  height={1392}
                  preload
                  sizes="(max-width: 900px) calc(100vw - 40px), (max-width: 1280px) 60vw, 760px"
                />
              </Link>
            </div>
            <figcaption>
              The LuxEngine editor playing its Benchmark scene in Sponza.
            </figcaption>
          </figure>
        </section>

        <section className="wrap home-stats" aria-labelledby="stats-title">
          <div className="home-stats-heading">
            <h2 id="stats-title">LuxEngine in numbers</h2>
            <a href={`${luxRepoUrl}/tree/${statsRevision}`} className="text-link">
              <span>
                Source snapshot from{" "}
                <time dateTime={statsDate.iso}>{statsDate.label}</time>
              </span>
              <Arrow diagonal />
            </a>
          </div>
          <dl className="home-numbers">
            <div>
              <dt>Commits in dev history</dt>
              <dd>1,488</dd>
            </div>
            <div>
              <dt>C++ source and header files</dt>
              <dd>677</dd>
            </div>
            <div>
              <dt>GLSL and HLSL shader files</dt>
              <dd>63</dd>
            </div>
          </dl>
        </section>

        <section className="wrap home-work" id="work" aria-labelledby="work-title">
          <div className="home-work-head">
            <h2 id="work-title">What I built</h2>
            <p>
              Every image here is a capture from the engine.
            </p>
          </div>

          <System
            id="renderer-title"
            title="Renderer"
            intro="I render opaque geometry into a G-buffer and shade it with deferred PBR. Transparent surfaces get a separate forward pass."
            details={renderer}
            link={{ href: "/docs/rendering.html", label: "Renderer notes" }}
            capture={
              <Capture
                src="/images/lux-render-features-play.webp"
                alt="Glowing panels, colored lights, and spheres reflected in a dark glossy floor"
                caption="RenderFeatures in play mode. I use it to check emissive materials and reflections."
              />
            }
          />

          <div className="work-scenes" aria-labelledby="scenes-title">
            <h3 id="scenes-title">Scenes I test with</h3>
            <div className="work-scene-grid">
              {testScenes.map((scene) => (
                <Capture
                  key={scene.src}
                  {...scene}
                  sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1280px) 46vw, 588px"
                />
              ))}
            </div>
            <Link href="/lux#screenshots" className="text-link">
              See all 15 captures <Arrow />
            </Link>
          </div>

          <System
            id="editor-title"
            title="Scene and material editor"
            intro="I edit, simulate and play scenes in a docking ImGui editor. The material editor shows textures and emission beside a live preview."
            details={editor}
            link={{ href: "/docs/editor.html", label: "Editor guide" }}
            flip
            capture={
              <Capture
                src="/images/lux-material-editor.webp"
                alt="The material editor showing surface and emission settings beside a glowing sphere preview"
                caption="The material editor with the emissive material RF_Emit_Cool open."
                width={3839}
              />
            }
          />

          <System
            id="physics-title"
            title="Physics"
            intro="I use Jolt for 3D physics and Box2D for 2D. Meshes are cooked into colliders once and cached."
            details={physics}
            link={{ href: "/docs/scenes-and-physics.html", label: "Scenes and physics" }}
            capture={
              <Capture
                src="/images/lux-physics-yard.webp"
                alt="Hundreds of capsules and spheres scattered across a ramp and floor"
                caption="The physics yard. Hundreds of rigid bodies tumble off a ramp under Jolt."
              />
            }
          />

          <div className="work-pair">
            <System
              id="scripting-title"
              title="C# scripting"
              intro="Gameplay code lives in C# script components that I attach to entities."
              details={scripting}
              link={{ href: "/docs/scripting.html", label: "Scripting guide" }}
            />
            <System
              id="audio-title"
              title="Audio"
              intro="Audio is built into the engine. Soundwave, my acoustics code, decides how a sound reaches the listener."
              details={audio}
              link={{ href: "/docs/audio.html", label: "Audio notes" }}
            />
          </div>
        </section>

        <section className="wrap home-try" aria-labelledby="try-title">
          <div>
            <h2 id="try-title">Try LuxEngine</h2>
            <p>
              The Windows and Linux builds on GitHub are pre-releases. Each zip
              has the editor, its resources and the sample project. You can
              also build it from source.
            </p>
          </div>
          <div className="button-row">
            <a href={luxReleasesUrl} className="text-link">
              Download a pre-release <Arrow diagonal />
            </a>
            <Link href="/lux#setup" className="text-link">
              Build from source <Arrow />
            </Link>
            <Link href="/lux#roadmap" className="text-link">
              See my roadmap <Arrow />
            </Link>
          </div>
        </section>

        <section className="wrap home-about" id="about" aria-labelledby="about-title">
          <h2 id="about-title">About me</h2>
          <div className="home-about-copy">
            <p>
              Starbounded is the name I publish my work under. I started
              LuxEngine to understand how a game engine fits together. The editor is where I put those systems together and
              see what works.
            </p>
            <p>
              I keep the source, docs and roadmap public as I go. If you have a
              question about something I built,{" "}
              <a href={`mailto:${contactEmail}`}>send me an email</a>.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
