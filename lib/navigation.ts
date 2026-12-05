export type NavigationLink = {
  label: string;
  href: string;
  /** Static MkDocs pages need a full document navigation. */
  document?: boolean;
};

export const githubOrgUrl = "https://github.com/starbounded-dev";
export const luxRepoUrl = "https://github.com/starbounded-dev/LuxEngine";
export const luxReleasesUrl = `${luxRepoUrl}/releases`;
export const contactEmail = "hello@starbounded.com";

export const navigationLinks = [
  { label: "Work", href: "/#products" },
  { label: "LuxEngine", href: "/lux" },
  { label: "Docs", href: "/docs/", document: true },
  { label: "About", href: "/#company" },
] as const satisfies readonly NavigationLink[];
