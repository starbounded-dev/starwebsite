import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import { SkyChart } from "@/components/SkyChart";
import { StarDisc } from "@/components/StarDisc";
import { contactEmail, githubOrgUrl } from "@/lib/navigation";
import { skyRepos, stars, syncedLabel } from "@/lib/sky";

// Only projects whose repositories are public belong here.
const projects = [
  {
    key: "lux",
    name: "LuxEngine",
    what: "A 3D game engine and editor for Windows and Linux, written in C++20. You can download a pre-release or build it from source.",
    status: "In development",
    license: "Apache-2.0",
    links: [
      { label: "Explore LuxEngine", href: "/lux" },
      { label: "Read the docs", href: "/docs" },
    ],
  },
  {
    key: "launcher",
    name: "Starbounded Launcher",
    what: "A desktop launcher for modded Minecraft servers. It sorts out Java, Forge and the mods for you. We forked it from Helios Launcher.",
    status: "Last release, May 2025",
    license: "MIT",
    links: [{ label: "See it on GitHub", href: skyRepos[1].url }],
  },
  {
    key: "site",
    name: "starbounded.com",
    what: "This site. The star chart, the live roadmap and the docs reader are all in the repository.",
    status: "Updated often",
    license: "GPL-2.0",
    links: [{ label: "See it on GitHub", href: skyRepos[2].url }],
  },
] as const;

const history = [
  { date: "January 2023", text: "We start sharing work as Starbounded." },
  { date: "July 2024", text: "First commit to the Minecraft launcher, the star nearest the centre of the chart." },
  { date: "January 2025", text: "First commit to the engine that becomes LuxEngine." },
  { date: "February 2026", text: "The starbounded.com repository opens." },
  { date: "November 2026", text: "LuxEngine 2026.1 pre-releases go up for Windows and Linux." },
  { date: "Next", text: "LuxEngine 2027.1, the release meant for people who have never opened it.", href: "/lux/roadmap" },
];

function ProjectLink({ href, label }: { href: string; label: string }) {
  return href.startsWith("/") ? (
    <Link href={href} className="text-link">{label} <Arrow /></Link>
  ) : (
    <a href={href} className="text-link">{label} <Arrow diagonal /></a>
  );
}

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main-content">
        <section className="wrap hero" aria-labelledby="home-title">
          <div className="hero-copy">
            <h1 id="home-title">We make tools for building worlds.</h1>
            <p className="lede">
              Starbounded is an independent software studio in Canada. We work
              in public, so this is our sky: every star is a commit.
            </p>
          </div>
          <SkyChart />
          <p className="hero-key">
            Midnight is at the top and noon at the bottom. The centre is July
            2024 and the rim is {syncedLabel}. Bigger stars changed more lines.
            Drag across the chart, or tap it, to put bounds around some.
          </p>
        </section>

        <section className="wrap work" id="work" aria-labelledby="work-title">
          <h2 id="work-title">What we’re making</h2>
          <ul className="projects" role="list">
            {projects.map((project, index) => (
              <li key={project.key} data-project={project.key}>
                <StarDisc repo={index} />
                <div className="project-copy">
                  <h3>{project.name}</h3>
                  <p>{project.what}</p>
                  <div className="link-row">
                    {project.links.map((link) => <ProjectLink key={link.href} {...link} />)}
                  </div>
                </div>
                <dl className="project-facts">
                  <div><dt>Status</dt><dd>{project.status}</dd></div>
                  <div><dt>License</dt><dd>{project.license}</dd></div>
                  <div>
                    <dt>Our commits</dt>
                    <dd>{stars.filter((s) => s.repo === index).length.toLocaleString("en-US")}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </section>

        <section className="studio" id="studio" aria-labelledby="studio-title">
          <div className="wrap studio-inner">
            <div className="studio-copy">
              <h2 id="studio-title">A small studio that shows its work</h2>
              <p>
                We learn how things work by making them ourselves. That is how
                a renderer, a sound engine and an editor ended up in the same
                repository.
              </p>
              <p>
                The source, the roadmap and the docs are public while we build,
                not after. When something is half finished or missing, the page
                about it says so.
              </p>
              <a href={githubOrgUrl} className="text-link">
                Browse our repositories <Arrow diagonal />
              </a>
            </div>
            <ol className="history" role="list">
              {history.map((entry) => (
                <li key={entry.date}>
                  <span>{entry.date}</span>
                  <p>
                    {entry.text}{" "}
                    {entry.href ? <Link href={entry.href}>See the roadmap</Link> : null}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="wrap contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Say hello</h2>
          <p>Questions about something we made, or something you’re making with it, are welcome.</p>
          <a className="contact-mail" href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </section>
      </main>
      <Footer />
    </>
  );
}
