export type NavigationLink = { label: string; href: string };

export const siteUrl = "https://www.starbounded.com";
export const luxRepoUrl = "https://github.com/starbounded-dev/LuxEngine";
// The default branch (master) is stale and carries an older license; current
// work and the Apache-2.0 license live on dev.
export const luxSourceUrl = `${luxRepoUrl}/tree/dev`;
// The Windows and Linux zips are published as GitHub pre-releases. Never link
// /releases/latest: it resolves to an old full release with a different build.
export const luxReleasesUrl = `${luxRepoUrl}/releases`;
export const contactEmail = "hello@starbounded.com";

export const mainLinks = [
  { label: "Features", href: "/lux" },
  { label: "Docs", href: "/docs" },
  { label: "Roadmap", href: "/lux/roadmap" },
] as const satisfies readonly NavigationLink[];
