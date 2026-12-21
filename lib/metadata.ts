import type { Metadata } from "next";

/** Page metadata for LuxEngine pages, with the editor capture as the preview. */
export function luxMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Starbounded",
      type: "website",
      images: [{ url: "/images/lux-hero.webp", width: 2560, height: 1392, alt: "The LuxEngine editor playing its Benchmark scene in Sponza" }],
    },
  };
}
