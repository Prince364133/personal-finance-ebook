import type { Metadata } from "next";
import { siteConfig, THIR30_OFFER } from "@/config/site";

export interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const fullTitle = absoluteTitle
    ? title
    : `${title} | ${siteConfig.fullBrandTitle}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      type: "website",
      locale: siteConfig.locale,
      siteName: siteConfig.brandName,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${siteConfig.fullBrandTitle} — ${siteConfig.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export function serializeJsonLd(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}

export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.fullBrandTitle,
    url: siteConfig.siteUrl,
    description: siteConfig.description,
    logo: `${siteConfig.siteUrl}/icon.svg`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: siteConfig.supportEmail,
      availableLanguage: ["English"],
    },
  };
}

export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.fullBrandTitle,
    url: siteConfig.siteUrl,
    description: siteConfig.description,
    inLanguage: siteConfig.language,
  };
}

export function buildThir30ProductSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: THIR30_OFFER.name,
    description: siteConfig.description,
    offers: {
      "@type": "Offer",
      price: String(THIR30_OFFER.priceInr),
      priceCurrency: THIR30_OFFER.currency,
      availability: "https://schema.org/InStock",
      url: siteConfig.siteUrl,
    },
  };
}
