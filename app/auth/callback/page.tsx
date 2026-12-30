import type { Metadata } from "next";
import { Box } from "@/components/Box";
import { SignInEnd } from "@/components/SignInEnd";

export const metadata: Metadata = { title: "Signing in | OpenSmash Ultimate", robots: { index: false }, referrer: "no-referrer" };

export default function Page() {
  return <main id="main" className="alone scene c-pink"><Box title="Sign in"><SignInEnd /></Box></main>;
}
