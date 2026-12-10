import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import Script from "next/script";
import { siteConfig } from "@/config/site";
import { SkipToContent } from "@/components/navigation/SkipToContent";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { NonReaderChrome } from "@/components/layout/NonReaderChrome";
import { Thir30CheckoutProvider } from "@/components/checkout/CheckoutProvider";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { ExitIntentProvider } from "@/components/exit-intent/ExitIntentProvider";
import {
  META_PIXEL_INIT_SNIPPET,
  META_PIXEL_NOSCRIPT_HTML,
} from "@/lib/meta-pixel";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildOrganizationSchema } from "@/lib/seo";
import "@/styles/globals.css";

const newsreader = localFont({
  src: [
    { path: "../fonts/newsreader-latin-wght-normal.woff2", weight: "200 800", style: "normal" },
    { path: "../fonts/newsreader-latin-wght-italic.woff2", weight: "200 800", style: "italic" },
  ],
  display: "swap",
  variable: "--font-newsreader",
});

const plusJakartaSans = localFont({
  src: [
    { path: "../fonts/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800", style: "normal" },
    { path: "../fonts/plus-jakarta-sans-latin-wght-italic.woff2", weight: "200 800", style: "italic" },
  ],
  display: "swap",
  variable: "--font-plus-jakarta",
});

const jetbrainsMono = localFont({
  src: [
    { path: "../fonts/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", style: "normal" },
  ],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: `${siteConfig.fullBrandTitle} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.brandName}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.brandName,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-[100dvh] flex-col bg-[var(--color-bg-canvas)] text-[var(--color-ink-primary)] antialiased">
        <Script
          id="meta-pixel-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: META_PIXEL_INIT_SNIPPET }}
        />
        <noscript dangerouslySetInnerHTML={{ __html: META_PIXEL_NOSCRIPT_HTML }} />
        <JsonLd data={buildOrganizationSchema()} />
        <Thir30CheckoutProvider>
          <SkipToContent />
          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <NonReaderChrome>
            <Footer />
          </NonReaderChrome>
        </Thir30CheckoutProvider>
        <ExitIntentProvider>
          <Script
          src="https://pay.vaishora.com/sdk/v1/180-core-sdk.min.js"
          strategy="afterInteractive"
        />
        <MetaPixel />
      </ExitIntentProvider>
      </body>
    </html>
  );
}
