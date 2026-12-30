import type { Metadata } from "next";
import { SITE_URL } from "./config";

/** a page's title, description, address and preview; `hidden` keeps it out of the search engines */
export function meta(path: string, title: string, description: string, hidden = false): Metadata {
  const url = SITE_URL + path, image = { url: SITE_URL + "og.png", width: 1200, height: 630, alt: "OpenSmash Ultimate: recompiled, not emulated" };
  return {
    title, description, alternates: { canonical: url }, robots: hidden ? { index: false } : undefined,
    openGraph: { type: "website", siteName: "OpenSmash Ultimate", title, description, url, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
