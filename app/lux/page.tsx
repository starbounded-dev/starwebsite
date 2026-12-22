import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import { NightSky } from "@/components/NightSky";
import { ScenePreview } from "@/components/ScenePreview";
import { SetupGuide } from "@/components/SetupGuide";
import { highlight } from "@/lib/highlight";
import { loadRoadmap } from "@/lib/github-roadmap";
import { luxReleasesUrl, luxRepoUrl, luxSourceUrl } from "@/lib/navigation";
import { luxMetadata } from "@/lib/metadata";
import { RELEASE } from "@/lib/roadmap";

export const revalidate = 300;

const description =
  "An open-source 3D game engine and editor for Windows and Linux, written in C++20. It renders with Vulkan today, and DirectX 12 is planned.";

export const metadata: Metadata = luxMetadata("LuxEngine features", description, "/lux");

type Fact = { term: string; detail: string };

// Every line below comes from "What works today" in the LuxEngine README on
// dev, or from documentation/docs. See .claude/skills/website-copy.
const light: Fact[] = [
  { term: "Shading", detail: "Deferred PBR for opaque surfaces, with a separate forward pass for transparent ones." },
  { term: "Many lights", detail: "Point and spot lights are culled per froxel cluster before shading." },
  { term: "Area lights", detail: "Rect, disk, sphere and tube, shaded with Linearly Transformed Cosines." },
  { term: "Sun shadows", detail: "Cascaded shadow maps, 2K by default." },
  { term: "Reflections", detail: "Screen-space reflections traced against a hierarchical depth buffer." },
  { term: "Ambient occlusion", detail: "GTAO with a denoiser." },
  { term: "Bloom", detail: "FFT convolution with an adjustable glare kernel." },
  { term: "Exposure and tone", detail: "Manual, EV100, physical camera or auto-exposure, then ACES or AgX." },
];

const motion: Fact[] = [
  { term: "3D physics", detail: "Jolt rigid bodies, compound and mesh colliders, and a character controller." },
  { term: "2D physics", detail: "Box2D rigid bodies with box and circle colliders." },
  { term: "Animation", detail: "Skinned glTF and FBX models, cross-fades, root motion and a state-machine graph. Windows only so far." },
  { term: "Particles", detail: "Bursts, curves over life and flipbooks. Each system is one instanced draw." },
];

const sound: Fact[] = [
  { term: "Walls", detail: "Each one muffles a sound by how little its material lets through." },
  { term: "Doorways", detail: "Sound finds its way around corners and through openings." },
  { term: "Rooms", detail: "Rays from the listener measure the space on the GPU to set the reverb." },
  { term: "Mixer", detail: "Buses with up to eight effects each, played through miniaudio." },
];

const editor: Fact[] = [
  { term: "Undo", detail: "Undo and redo restore scene snapshots, listed in a History panel." },
  { term: "Prefabs", detail: "Variants keep per-component overrides you can revert or apply." },
  { term: "Game UI", detail: "Screen-space canvases with buttons, sliders, and keyboard and gamepad navigation." },
  { term: "Export", detail: "Assets and shaders go into binary packs that Lux-Runtime plays without the editor." },
];

const script = `public class Mover : Entity
{
    [Header("Movement")]
    [Range(0.0f, 20.0f)]
    public float Speed = 3.0f;

    void OnUpdate(float ts)
    {
        if (Input.IsKeyDown(KeyCode.W))
            Translation = Translation
                + new Vector3(0.0f, 0.0f, -Speed * ts);
    }
}`;

function Facts({ items }: { items: Fact[] }) {
  return (
    <dl className="facts">
      {items.map(({ term, detail }) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

function Shot({ src, alt, caption, sizes = "(max-width: 900px) calc(100vw - 40px), 700px" }: {
  src: string;
  alt: string;
  caption: string;
  sizes?: string;
}) {
  return (
    <figure className="shot">
      <Image src={src} alt={alt} width={3840} height={2088} sizes={sizes} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default async function LuxPage() {
  const [{ data: roadmap }, code] = await Promise.all([loadRoadmap(), highlight(script, "csharp")]);
  const mustHaves = [...roadmap.columns.inProgress.filter((c) => /^M\d/.test(c.tag ?? "")), ...roadmap.columns.mustTodo];

  return (
    <>
      <Nav current="/lux" />
      <main id="main-content">
        <section className="lux-hero" aria-labelledby="lux-title">
          <NightSky className="band">
          <div className="wrap lux-intro">
            <h1 id="lux-title" data-quiet>A game engine you can read.</h1>
            <div>
              <p className="lede" data-quiet>
                LuxEngine is our open-source 3D engine and editor for Windows
                and Linux, written in C++20. It renders with Vulkan today, and
                DirectX 12 is planned.
              </p>
              <div className="link-row">
                <a href={luxReleasesUrl} className="button">Download a pre-release <Arrow diagonal /></a>
                <a href="#setup" className="text-link">Build from source <Arrow /></a>
                <a href={luxSourceUrl} className="text-link">Read the source <Arrow diagonal /></a>
              </div>
            </div>
          </div>
          </NightSky>
          <figure className="wrap lux-capture shot">
            <Image
              src="/images/lux-hero.webp"
              alt="The LuxEngine editor playing the Benchmark scene: Sponza’s sunlit vaults in the game view, beside the scene hierarchy, content browser and renderer settings"
              width={2560}
              height={1392}
              preload
              sizes="(max-width: 1360px) calc(100vw - 40px), 1280px"
            />
            <figcaption>The editor playing its Benchmark scene. It’s in development and not ready for production games.</figcaption>
          </figure>
        </section>

        <section className="wrap lux-section" aria-labelledby="light-title">
          <div className="lux-head">
            <h2 id="light-title">Light</h2>
            <p>
              Lux is Latin for light, and the renderer is where most of the work
              has gone. Turn an effect off and the render graph skips its pass,
              so you don’t pay for it.
            </p>
          </div>
          <div className="lux-pair">
            <Shot src="/images/lux-render-features-play.webp" alt="Glowing panels, colored lights and spheres reflected in a dark glossy floor" caption="RenderFeatures, a scene for checking reflections and emissive materials." />
            <Shot src="/images/lux-many-lights.webp" alt="Rows of dark cubes lit by pools of colored light" caption="ManyLights, with hundreds of small point lights." />
          </div>
          <Facts items={light} />
          <Link href="/docs/rendering" className="text-link">Rendering and materials <Arrow /></Link>
        </section>

        <section className="wrap lux-section lux-split" aria-labelledby="motion-title">
          <Shot src="/images/lux-physics-yard.webp" alt="Hundreds of capsules and spheres scattered across a ramp and floor" caption="The physics yard. Hundreds of rigid bodies tumble off a ramp." />
          <div>
            <h2 id="motion-title">Movement</h2>
            <Facts items={motion} />
            <Link href="/docs/scenes-and-physics" className="text-link">Scenes and physics <Arrow /></Link>
          </div>
        </section>

        <section className="wrap lux-section lux-split" data-flip aria-labelledby="script-title">
          <div>
            <h2 id="script-title">Scripts</h2>
            <p>
              Game code is C# on .NET 10. Attach a script to an entity, and its
              public fields show up in the inspector. Scripts hot reload while
              the editor runs, and Beam, the built-in code editor, marks
              compiler errors in place.
            </p>
            <Link href="/docs/scripting" className="text-link">Write a first script <Arrow /></Link>
          </div>
          <div className="code-sample" tabIndex={0} role="region" aria-label="Example script, Mover.cs" dangerouslySetInnerHTML={{ __html: code }} />
        </section>

        <section className="lux-band" aria-labelledby="sound-title">
          <div className="wrap lux-section">
            <div className="lux-head">
              <h2 id="sound-title">Sound</h2>
              <p>
                Soundwave, the engine’s acoustics, works out how a sound reaches
                the listener from the shape of the scene and what it’s made of.
              </p>
            </div>
            <Facts items={sound} />
            <Link href="/docs/audio" className="text-link">Audio <Arrow /></Link>
          </div>
        </section>

        <section className="wrap lux-section lux-split" aria-labelledby="editor-title">
          <Shot src="/images/lux-material-editor.webp" alt="The material editor showing surface and emission settings beside a glowing sphere preview" caption="The material editor, with an emissive material open." />
          <div>
            <h2 id="editor-title">The editor</h2>
            <Facts items={editor} />
            <Link href="/docs/editor" className="text-link">Find your way around <Arrow /></Link>
          </div>
        </section>

        <section className="wrap lux-section" id="screenshots" aria-labelledby="shots-title">
          <div className="lux-head">
            <h2 id="shots-title">Look around</h2>
            <p>Every image is a capture from the engine. Nothing was staged or composited.</p>
          </div>
          <ScenePreview />
        </section>

        <section className="lux-band" id="roadmap" aria-labelledby="next-title">
          <div className="wrap lux-section lux-next">
            <div>
              <h2 id="next-title">What’s missing</h2>
              <p>
                There’s no networking or AI navigation. Terrain is still on a
                branch, and skeletal animation isn’t verified on Linux. The
                scripting API has no input actions or save games yet.
              </p>
              <p>
                {RELEASE} is for someone new to the engine: download one zip,
                make a small game, and export it.
              </p>
              <Link href="/lux/roadmap" className="text-link">See the whole roadmap <Arrow /></Link>
            </div>
            <ul className="must-list" role="list" aria-label={`Must-haves still open for ${RELEASE}`}>
              {mustHaves.map((card) => (
                <li key={card.key}>
                  <a href={card.url ?? roadmap.board.url}>{card.title}</a>
                  <span>
                    {card.progress && card.progress.total > 0
                      ? `${card.progress.done} of ${card.progress.total} done`
                      : card.status === "In Progress" ? "In progress" : "Not started"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="wrap lux-section setup" id="setup" aria-labelledby="setup-title">
          <div>
            <h2 id="setup-title">Build it yourself</h2>
            <p>These steps are for Windows. You need:</p>
            <ul className="requirements">
              <li>Git and Git LFS</li>
              <li>Visual Studio 2022 or 2026</li>
              <li>Python 3.9 or newer</li>
              <li>Vulkan SDK 1.4.335</li>
              <li>.NET SDK 10</li>
            </ul>
            <div className="link-row">
              <Link href="/docs/getting-started" className="text-link">Full Windows guide <Arrow /></Link>
              <Link href="/docs/getting-started#linux" className="text-link">Build on Linux <Arrow /></Link>
            </div>
          </div>
          <SetupGuide />
        </section>

        <p className="wrap lux-bug">
          Found a bug? A small scene that reproduces it helps us most.{" "}
          <a href={`${luxRepoUrl}/issues`}>Report it on GitHub</a>
        </p>
      </main>
      <Footer />
    </>
  );
}
