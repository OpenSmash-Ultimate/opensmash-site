import type { ReactNode } from "react";
import { Mark } from "./Mark";
import { Shell } from "./Shell";

/** the launcher's News page: a black top with a yellow line, and the text on white */
export function Legal({ title, date, children }: { title: string; date: string; children: ReactNode }) {
  return (
    <Shell page="other">
      <div className="news">
        <div className="news-head"><h1 className="wrap"><Mark name="page" />{title}</h1></div>
        <article className="wrap text"><p className="date">Last updated: {date}</p>{children}<p><a href="/">Back to the start</a></p></article>
      </div>
    </Shell>
  );
}
