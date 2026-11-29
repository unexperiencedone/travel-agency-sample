import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Dock, Footer, Header } from "@/components/Chrome";
import { AppShell } from "@/components/InstallApp";
import { PageTransition } from "@/components/PageTransition";
import { Picker } from "@/components/Picker";
import { PrefsProvider } from "@/components/Prefs";
import { Sounds } from "@/components/Sounds";
import { fromPrice } from "@/components/DestinationCard";
import { toPlace } from "@/lib/places";
import { SITE } from "@/lib/site";
import { services } from "@/server/services";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: "Trips within India and abroad with every rupee shown, on one shareable link.",
  robots: { index: false, follow: false }, // Demo build: change before production.
  applicationName: SITE.name,
  // Added to an iPhone home screen, it opens full screen like the Android app.
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" },
};
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f6f8fc" }, { media: "(prefers-color-scheme: dark)", color: "#141414" }],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // The picker lists every destination on every page.
  const places = (await services().catalog.list()).map((d) => toPlace(d, fromPrice(d)));
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <PrefsProvider>
          <Sounds />
          <AppShell />
          <a href="#main" className="btn btn-primary fixed left-4 top-2 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
          <Header />
          <main id="main" className="overflow-x-clip">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
          <Dock />
          <Picker places={places} />
        </PrefsProvider>
      </body>
    </html>
  );
}
