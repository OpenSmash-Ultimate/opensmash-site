import { Shell } from "@/components/Shell";
import { Box } from "@/components/Box";

export const metadata = { title: "Page not found | OpenSmash Ultimate", robots: { index: false } };

export default function NotFound() {
  return <Shell page="other"><div className="scene c-orange lost"><p className="four" aria-hidden="true">404</p><Box title="Page not found"><p>This page took a hit and flew off the stage.</p><p className="answers"><a className="ok" href="/">Back to the start</a></p></Box></div></Shell>;
}
