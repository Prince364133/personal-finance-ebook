import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/calculator", "/contact", "/terms", "/privacy", "/delivery-policy", "/refund-policy"];
  return routes.map((r) => ({
    url: `${siteConfig.siteUrl}${r}`,
    lastModified: new Date(),
    changeFrequency: r === "" ? "weekly" : "monthly",
    priority: r === "" ? 1.0 : 0.7,
  }));
}
