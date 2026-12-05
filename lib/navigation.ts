export type NavigationLink = {
  label: string;
  href: string;
  /** Static MkDocs pages need a full document navigation. */
  document?: boolean;
};

export const githubOrgUrl = "https://github.com/starbounded-dev";
export const luxRepoUrl = "https://github.com/starbounded-dev/LuxEngine";
// The default branch (master) is stale and carries an older license; current
// work and the Apache-2.0 license live on dev.
export const luxSourceUrl = `${luxRepoUrl}/tree/dev`;
// The Windows and Linux zips are published as GitHub pre-releases. Never link
// /releases/latest: it resolves to an old full release with a different build.
export const luxReleasesUrl = `${luxRepoUrl}/releases`;
export const contactEmail = "hello@starbounded.com";

export const navigationLinks = [
  { label: "Work", href: "/#work" },
  { label: "LuxEngine", href: "/lux" },
  { label: "Docs", href: "/docs/", document: true },
  { label: "About", href: "/#about" },
] as const satisfies readonly NavigationLink[];
