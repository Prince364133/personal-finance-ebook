import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/calculator", "/contact", "/terms", "/privacy", "/delivery-policy", "/refund-policy"],
        disallow: ["/api/", "/thank-you", "/checkout/", "/reader"],
      },
    ],
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
  };
}
