import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { CSP_META, DEPLOY_TARGET, SITE_URL } from "@/lib/config";
import "./assets.css";
import "./site.css";

export const metadata: Metadata = { metadataBase: new URL(SITE_URL), applicationName: "OpenSmash Ultimate" };
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "light" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {DEPLOY_TARGET === "pages" && (
        <head>
          <meta httpEquiv="Content-Security-Policy" content={CSP_META} />
        </head>
      )}
      <body>{children}</body>
    </html>
  );
}
