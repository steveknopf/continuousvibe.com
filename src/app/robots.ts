import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The cart, checkout and post-purchase offers are personal; the API is for the site itself.
      disallow: ["/api/", "/cart", "/checkout", "/review", "/offer/", "/thank-you", "/print-pair/"],
    },
    sitemap: absolute("/sitemap.xml"),
  };
}
