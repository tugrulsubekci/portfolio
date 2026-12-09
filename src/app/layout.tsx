import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { siteJsonLd, toJsonLd } from "@/lib/schema";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import { themeInitScript } from "@/lib/theme";
import { consentInitScript } from "@/lib/consent";
import { ServiceWorkerCleanup } from "@/components/ServiceWorkerCleanup";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { VitalsReporter } from "@/components/VitalsReporter";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { ConsentBanner } from "@/components/organisms/ConsentBanner";
import { AskLauncher } from "@/components/organisms/AskLauncher";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PublicOnly } from "@/components/PublicOnly";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "Tugrul Subekci";
const description = SITE_DESCRIPTION;
const siteUrl = SITE_URL;

export const metadata: Metadata = {
  // Pages set a short title; the template adds the name.
  title: { default: title, template: `%s | ${title}` },
  description: description,
  authors: [{ name: "Tugrul Subekci" }],
  creator: "Tugrul Subekci",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Tugrul Subekci",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  // Open Graph meta tags for social media sharing
  openGraph: {
    title: title,
    description: description,
    url: siteUrl,
    siteName: "Tugrul Subekci",
    type: "website",
    locale: "en_US",
  },
  // Twitter Card meta tags
  twitter: {
    card: "summary_large_image",
    title: title,
    description: description,
    creator: "@tugrulsubekci",
  },
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: siteUrl,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Light is the default theme regardless of the OS setting.
  themeColor: "#f7f5f0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        {/* Set the theme before first paint to avoid a flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Hide the cookie banner before first paint for visitors who have already chosen */}
        <script dangerouslySetInnerHTML={{ __html: consentInitScript }} />
        <link rel="alternate" type="application/rss+xml" title="Tugrul Subekci – Blog" href={`${siteUrl}/rss.xml`} />
        {/* JSON-LD Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(siteJsonLd(description)) }}
        />
      </head>
      <body
        className={`${newsreader.variable} ${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ServiceWorkerCleanup />
        {/* Cookie choice; Google Analytics loads only after "Accept". First in the body, so it paints with the
            first frame: on text-light pages it is the LCP element, and after a long page (/archive) it painted a
            frame late, which Lighthouse's simulation turned into a 3-4s LCP. Fixed position, so it doesn't move. */}
        {/* Not on /admin: the owner's pages get no banner, Ask button or analytics. */}
        <PublicOnly>
          <ConsentBanner />
        </PublicOnly>
        <TooltipProvider>
          {children}
          <PublicOnly>
            <AskLauncher />
          </PublicOnly>
        </TooltipProvider>
        <PublicOnly>
          <GoogleAnalytics />
          {/* Cookieless visit statistics and Core Web Vitals; visitors can opt out on /privacy */}
          <SiteAnalytics />
          {/* Real-user Core Web Vitals for /stats; same opt-out */}
          <VitalsReporter />
        </PublicOnly>
      </body>
    </html>
  );
}
