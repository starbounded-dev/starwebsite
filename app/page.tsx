import Image from "next/image";
import Link from "next/link";
import { Bounds } from "@/components/Bounds";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import { contactEmail, luxReleasesUrl, luxRepoUrl } from "@/lib/navigation";

// Counted from the engine's dev tree at this revision. The file counts cover
// Core/Source and Editor/Source (.cpp, .h, .hpp), and Editor/Resources/Shaders
// (.glsl and .hlsl), respectively. Vendored code and shader headers are excluded.
const statsRevision = "b613aa269e8f2555b74132cf926396a623c63c29";

function WorkCapture({
  src,
  alt,
  caption,
  width = 3840,
}: {
  src: string;
  alt: string;
  caption: string;
  width?: number;
}) {
  return (
    <figure className="portfolio-capture">
      <div className="portfolio-shot">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={2088}
          sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 900px) calc(100vw - 56px), (max-width: 1280px) 58vw, 720px"
        />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main-content">
        <section className="wrap portfolio-work" id="products" aria-labelledby="home-title">
          <div className="portfolio-intro">
            <h1 id="home-title">I’m building LuxEngine</h1>
            <p>
              It’s my open-source 3D game engine and editor for Windows and
              Linux. I wrote it in C++23 and use Vulkan for rendering.
              DirectX 12 is coming.
            </p>
            <div className="button-row">
              <Link href="/lux" className="button button-primary">
                See LuxEngine <Arrow />
              </Link>
              <a href="#built" className="text-link">
                See the work <Arrow />
              </a>
            </div>
          </div>
          <figure className="portfolio-capture" id="lux">
            <div className="portfolio-frame">
              <Bounds />
              <Link
                href="/lux#screenshots"
                className="portfolio-shot"
                aria-label="Browse LuxEngine screenshots"
              >
                <Image
                  src="/images/lux-hero.webp"
                  alt="The LuxEngine editor running Sponza, with sunlit stone vaults in the viewport beside the scene hierarchy and renderer settings"
                  width={2560}
                  height={1392}
                  preload
                  sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 900px) calc(100vw - 56px), (max-width: 1100px) 57vw, 750px"
                />
              </Link>
            </div>
            <figcaption>Sponza running in the LuxEngine editor.</figcaption>
          </figure>
        </section>

        <section className="wrap portfolio-stats" aria-labelledby="stats-title">
          <div className="portfolio-stats-heading">
            <h2 id="stats-title">LuxEngine in numbers</h2>
            <a href={`${luxRepoUrl}/tree/${statsRevision}`} className="text-link">
              Source snapshot · Dec 4, 2026 <Arrow diagonal />
            </a>
          </div>
          <dl className="portfolio-details">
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

        <section className="wrap portfolio-systems" id="built" aria-labelledby="built-title">
          <h2 id="built-title">What I’ve built</h2>

          <div className="portfolio-system portfolio-system--rendering">
            <div className="portfolio-system-copy">
              <h3>Renderer</h3>
              <p>
                I render opaque geometry into a G-buffer and shade it with
                deferred PBR. Glass gets a separate forward pass. The render
                graph skips any effect I turn off.
              </p>
              <dl className="portfolio-tech">
                <div>
                  <dt>Bloom</dt>
                  <dd>FFT convolution with an adjustable glare kernel.</dd>
                </div>
                <div>
                  <dt>Sun shadows</dt>
                  <dd>2K cascaded shadow maps by default.</dd>
                </div>
                <div>
                  <dt>Reflections</dt>
                  <dd>Screen-space reflections using hierarchical depth.</dd>
                </div>
              </dl>
              <a href="/docs/rendering.html" className="text-link">
                Renderer notes <Arrow />
              </a>
            </div>
            <WorkCapture
              src="/images/lux-render-features-play.webp"
              alt="Glowing panels, colored lights, and spheres reflected in a dark floor"
              caption="RenderFeatures in play mode. I use this scene to check emissive materials and reflections."
            />
          </div>

          <div className="portfolio-scenes">
            <h3>Scenes I test with</h3>
            <div className="portfolio-scene-pair">
              <WorkCapture
                src="/images/lux-material-field.webp"
                alt="Textured boxes, spheres, and cylinders spread across a field"
                caption="Material field. I fly the camera past 6,000 meshes that share 128 materials."
              />
              <WorkCapture
                src="/images/lux-many-lights.webp"
                alt="Rows of cubes lit by pools of colored light"
                caption="ManyLights. I cull hundreds of point lights per froxel cluster before shading."
              />
            </div>
          </div>

          <div className="portfolio-system">
            <div className="portfolio-system-copy">
              <h3>Scene and material editor</h3>
              <p>
                I use a docking ImGui editor to edit, simulate, and play
                scenes. Undo restores snapshots, and prefab variants keep
                their per-component overrides.
              </p>
              <p>
                I can edit a material’s textures and emission next to a live
                preview, then inspect the result in the scene.
              </p>
              <a href="/docs/editor.html" className="text-link">
                Editor guide <Arrow />
              </a>
            </div>
            <WorkCapture
              src="/images/lux-material-editor.webp"
              alt="The material editor showing settings beside a glowing sphere preview"
              caption="Material editor with the emissive material RF_Emit_Cool open."
              width={3839}
            />
          </div>

          <div className="portfolio-system portfolio-system--simulation">
            <div className="portfolio-system-copy">
              <h3>Physics and scripting</h3>
              <p>
                I use Jolt for 3D physics and Box2D for 2D. C# scripts hot
                reload on .NET 10 through Coral. Lux-Runtime runs exported
                projects outside the editor.
              </p>
              <h3>Audio and acoustics</h3>
              <p>
                I use miniaudio for playback. Soundwave computes how much sound
                passes through each material, finds paths through doorways,
                and traces rays on the GPU to estimate room reverb.
              </p>
              <a href="/docs/audio.html" className="text-link">
                Soundwave notes <Arrow />
              </a>
            </div>
            <WorkCapture
              src="/images/lux-physics-yard.webp"
              alt="Hundreds of capsules and spheres rolling down a ramp in a LuxEngine scene"
              caption="Physics yard. Hundreds of rigid bodies tumble down a ramp under Jolt."
            />
          </div>
        </section>

        <section className="wrap portfolio-next" aria-labelledby="next-title">
          <div>
            <h2 id="next-title">Try the engine</h2>
            <p>
              I’ve published a few pre-release builds for Windows and Linux
              on GitHub. You can also build LuxEngine from source.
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

        <section className="wrap portfolio-about" id="company" aria-labelledby="about-title">
          <h2 id="about-title">About me</h2>
          <div className="portfolio-about-copy">
            <p>
              I started LuxEngine to understand how a game engine fits
              together. The editor is where I put those systems together and
              see what works.
            </p>
            <p>
              I keep the source and docs public as I go. If you have a question
              about something I built,{" "}
              <a href={`mailto:${contactEmail}`}>send me an email</a>.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
