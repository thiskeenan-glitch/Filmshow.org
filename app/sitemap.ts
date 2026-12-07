import type { MetadataRoute } from "next";
import { PUBLIC_SITE_URL } from "@/lib/public-site-seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/tickets", "/submit", "/archive", "/archive/v1", "/archive/toy-gun-premiere"].map((path) => ({
    url: new URL(path, PUBLIC_SITE_URL).toString(),
  }));
}
