import type { ReactNode } from "react";

/** the launcher's question box: a black top with the page's colour cut in, and the answers below */
export function Box({ title, children }: { title: string; children: ReactNode }) {
  return <div className="ask"><div className="box"><h1>{title}</h1><div className="box-body">{children}</div></div></div>;
}
