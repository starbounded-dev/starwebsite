export type NavigationLink = { label: string; href: string };

/** The studio's pages and the engine's pages each get their own header links. */
export type Section = "studio" | "lux";

export const siteUrl = "https://www.starbounded.com";
export const githubOrgUrl = "https://github.com/starbounded-dev";
export const launcherRepoUrl = "https://github.com/starbounded-dev/starbounded-launcher";
export const siteRepoUrl = "https://github.com/starbounded-dev/starwebsite";
export const luxRepoUrl = "https://github.com/starbounded-dev/LuxEngine";
// The default branch (master) is stale and carries an older license; current
// work and the Apache-2.0 license live on dev.
export const luxSourceUrl = `${luxRepoUrl}/tree/dev`;
// The Windows and Linux zips are published as GitHub pre-releases. Never link
// /releases/latest: it resolves to an old full release with a different build.
export const luxReleasesUrl = `${luxRepoUrl}/releases`;
export const contactEmail = "hello@starbounded.com";

export const studioLinks = [
  { label: "Work", href: "/#work" },
  { label: "Studio", href: "/#studio" },
  { label: "Contact", href: "/#contact" },
  { label: "LuxEngine", href: "/lux" },
] as const satisfies readonly NavigationLink[];

export const luxLinks = [
  { label: "Overview", href: "/lux" },
  { label: "Roadmap", href: "/lux/roadmap" },
  { label: "Docs", href: "/docs" },
] as const satisfies readonly NavigationLink[];

export const linksFor = (section: Section): readonly NavigationLink[] =>
  section === "lux" ? luxLinks : studioLinks;
