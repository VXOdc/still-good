import type { Metadata } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { KitchenProvider } from "@/components/KitchenProvider";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = {
  title: { default: "Still Good — Good food. Gone too soon.", template: "%s — Still Good" },
  description: "See where food gets wasted, try one useful step, and keep a private kitchen log in your browser.",
  applicationName: "Still Good",
  openGraph: {
    title: "Still Good — Good food. Gone too soon.",
    description: "See where food gets wasted, then start with what you already have.",
    type: "website",
  },
};

export const viewport = {
  themeColor: "#f8f3e9",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <KitchenProvider>
          <SiteShell>{children}</SiteShell>
        </KitchenProvider>
      </body>
    </html>
  );
}
