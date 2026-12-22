/** The docs sidebar. A page exists once it is listed here. */
export type DocsPage = { slug: string; label: string; about: string };

export const docsNav: { label: string; pages: DocsPage[] }[] = [
  {
    label: "Start here",
    pages: [
      { slug: "", label: "Welcome", about: "" },
      { slug: "getting-started", label: "Getting started", about: "The SDKs to install, then clone, generate and build on Windows or Linux." },
      { slug: "troubleshooting", label: "Troubleshooting", about: "Setup, build and startup problems, and how to get past them." },
    ],
  },
  {
    label: "Using LuxEngine",
    pages: [
      { slug: "editor", label: "The editor", about: "Edit, Play and Simulate, camera controls, shortcuts and every panel." },
      { slug: "rendering", label: "Rendering and materials", about: "What the renderer does, what it deliberately doesn’t, and how to compare changes." },
      { slug: "audio", label: "Audio", about: "Sounds, banks, the mixer, and acoustics that follow the scene’s geometry." },
      { slug: "scripting", label: "Scripting in C#", about: "A first script, the API you can reach, and what’s missing." },
      { slug: "scenes-and-physics", label: "Scenes and physics", about: "Scenes, prefabs with variants, Jolt in 3D and Box2D in 2D." },
      { slug: "assets-and-export", label: "Assets and export", about: "Imports, asset and shader packs, and exporting a player." },
      { slug: "profiling", label: "Profiling and debugging", about: "The Renderer Debugger, Tracy, RenderDoc, Aftermath and the headless tests." },
    ],
  },
  {
    label: "The project",
    pages: [
      { slug: "roadmap", label: "Roadmap to 2027.1", about: "What the next release is for, and what was left out of it." },
      { slug: "contributing", label: "Contributing", about: "Reporting bugs and sending changes." },
    ],
  },
];

export const docsPages = docsNav.flatMap((group) => group.pages);
export const docsHref = (slug: string) => (slug ? `/docs/${slug}` : "/docs");
