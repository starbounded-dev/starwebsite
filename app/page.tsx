import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Abilities, type Ability } from "@/components/Abilities";
import { Footer } from "@/components/Footer";
import { LightScene } from "@/components/LightScene";
import { Nav } from "@/components/Nav";
import { NightSky } from "@/components/NightSky";
import { highlight } from "@/lib/highlight";
import { luxReleasesUrl, luxSourceUrl } from "@/lib/navigation";
import { RELEASE } from "@/lib/roadmap";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const script = `public class Mover : Entity
{
    public float Speed = 3.0f;

    void OnUpdate(float ts)
    {
        if (Input.IsKeyDown(KeyCode.W))
            Translation = Translation
                + new Vector3(0, 0, -Speed * ts);
    }
}`;

// Claims come from the LuxEngine README on dev. See .claude/skills/website-copy.
const abilities: Ability[] = [
  {
    phrase: "draws hundreds of lights",
    caption: "ManyLights, a test scene full of small point lights. Turn an effect off and you don’t pay for it.",
    docs: { label: "Rendering docs", href: "/docs/rendering" },
    image: { src: "/images/view-many-lights.webp", alt: "Rows of dark cubes lit by pools of colored light" },
  },
  {
    phrase: "throws things around",
    caption: "The physics yard, where hundreds of rigid bodies tumble off a ramp.",
    docs: { label: "Physics docs", href: "/docs/scenes-and-physics" },
    image: { src: "/images/view-physics-yard.webp", alt: "Hundreds of capsules and spheres scattered below a ramp" },
  },
  {
    phrase: "carries sound through rooms",
    caption: "It works out how a sound reaches you from the shape of the room and what it’s made of.",
    docs: { label: "Audio docs", href: "/docs/audio" },
    image: { src: "/images/view-sponza-vaults.webp", alt: "Sunlit stone vaults and hanging banners in Sponza" },
  },
  {
    phrase: "runs your C#",
    caption: "Scripts hot reload while the editor runs, and their public fields show up in the inspector.",
    docs: { label: "Scripting docs", href: "/docs/scripting" },
  },
];

export default async function Home() {
  const code = await highlight(script, "csharp");
  return (
    <div className="always-night home">
      <Nav themed={false} />
      <main id="main-content">
        <NightSky className="hero">
          <LightScene />
          <h1>LuxEngine</h1>
          <div className="wrap hero-copy">
            <p data-quiet>An open-source 3D game engine and editor for Windows and Linux.</p>
            <a href={luxReleasesUrl} className="button">Download a pre-release</a>
          </div>
          <p className="hero-hint" aria-hidden="true">Move the light</p>
        </NightSky>

        <section className="wrap home-editor" aria-labelledby="editor-title">
          <div className="home-editor-copy">
            <h2 id="editor-title">The editor</h2>
            <p>Build the scene, write the scripts and press play in one window. This is it running the Benchmark scene.</p>
          </div>
          <div className="home-editor-shot">
            <Image
              src="/images/lux-hero.webp"
              alt="The LuxEngine editor playing the Benchmark scene: Sponza’s sunlit vaults in the game view, beside the scene hierarchy, content browser and renderer settings"
              width={2560}
              height={1392}
              sizes="(max-width: 700px) 170vw, (max-width: 1440px) calc(100vw - 40px), 1360px"
            />
          </div>
        </section>

        <section aria-labelledby="abilities-title">
          <Abilities items={abilities.map((item) => (item.image ? item : { ...item, code }))} />
        </section>

        <section className="home-start" aria-labelledby="start-title">
          <div className="wrap">
            <div>
              <h2 id="start-title">Try 2026.1</h2>
              <p>It’s a pre-release for Windows and Linux, still in development, so don’t ship a game on it yet.</p>
              <a href={luxReleasesUrl} className="button">Download it</a>
            </div>
            <ul role="list">
              <li><Link href="/docs">Docs</Link><p>Build the engine and write a first script.</p></li>
              <li><a href={luxSourceUrl}>Source code</a><p>C++20 and Vulkan, under the Apache 2.0 license.</p></li>
              <li><Link href="/lux/roadmap">Roadmap</Link><p>Next is {RELEASE}: download one zip, make a small game, and export it.</p></li>
              <li><Link href="/lux">Everything it does</Link><p>The full list of features, more screenshots, and what’s missing.</p></li>
            </ul>
          </div>
        </section>

        <section className="home-dawn" aria-labelledby="why-title">
          <div className="wrap">
            <h2 id="why-title">We wanted to know how a game engine works, so we’re writing one.</h2>
            <p>LuxEngine is made by Starbounded, an independent studio in Canada.</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
