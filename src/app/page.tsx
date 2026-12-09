import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { Thir30HomeView } from "@/components/thir30/Thir30HomeView";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildPageMetadata,
  buildThir30ProductSchema,
  buildWebSiteSchema,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `${siteConfig.fullBrandTitle} · 30-Day Money Laser Workbook (₹199)`,
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildWebSiteSchema()} />
      <JsonLd data={buildThir30ProductSchema()} />
      <Thir30HomeView />
    </>
  );
}
