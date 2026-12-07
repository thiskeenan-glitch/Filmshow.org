import type { Metadata } from "next";

export const PUBLIC_SITE_URL = "https://www.filmshow.org";
const image = { url: `${PUBLIC_SITE_URL}/images/filmshow-social-preview.png`, alt: "Filmshow logo on a black background", width: 4000, height: 4000 };

export function publicPageMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, PUBLIC_SITE_URL).toString();
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { title, description, url, siteName: "Filmshow", type: "website", locale: "en_US", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image.url, alt: image.alt }] },
  };
}

export const filmshowJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${PUBLIC_SITE_URL}/#organization`,
      name: "Filmshow",
      url: PUBLIC_SITE_URL,
      logo: image.url,
      description: "A Brooklyn cultural event combining short films and live experimental theater.",
    },
    {
      "@type": "WebSite",
      "@id": `${PUBLIC_SITE_URL}/#website`,
      name: "Filmshow",
      url: PUBLIC_SITE_URL,
      publisher: { "@id": `${PUBLIC_SITE_URL}/#organization` },
      inLanguage: "en-US",
    },
  ],
};
