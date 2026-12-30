import { MARKS, type MarkName } from "@/lib/marks";

/** one of the launcher's marks; only a picture beside a word, so readers skip it */
export function Mark({ name, className = "" }: { name: MarkName; className?: string }) {
  return (
    <svg className={"mark " + className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {MARKS[name].map((d, i) => <path key={i} d={d} fillRule="evenodd" />)}
    </svg>
  );
}

const PIECES = "M40.74 11.16l-.32 16.58c.72-1.01 1.87-1.51 3.45-1.51h27.01l-3.74 17.63 21.64-1.05 6.68-31.65ZM63.15 62.65l-1.67 7.87c-.22 1.08-.65 1.9-1.27 2.43-.61.55-1.59.82-2.9.82H39.54l-.28 15.07h24.43c10.27 0 16.46-5.03 18.55-15.07l2.01-9.5ZM29.61 60.08l-17.48-1.34-6.41 30.1h24.77ZM28.17 13.08c-4.73 2.3-7.77 6.69-9.11 13.15l-4.3 20.16 14.4-.69Z";
/** OpenSmash's emblem without its cross, in the text's colour */
export function Emblem({ className = "" }: { className?: string }) {
  return <svg className={"emblem " + className} viewBox="5 8 92 84" aria-hidden="true" focusable="false"><path d={PIECES} /></svg>;
}
/** the emblem as in the launcher's header: white with a yellow cross */
export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path fill="#fff" d={PIECES} />
      <path fill="#ffcc28" stroke="#000" strokeWidth="1.5" paintOrder="stroke" d="M96.16 46.46l-.14 14.7-10.94-.84-21.09-1.62-28.12-2.16-.33 17.23-.28 15.07-.1 5.23h-.51l-.16-5.23-.46-15.07-.48-15.35-.06-2.06-20.51-1.57-7.93-.61.08-3.32 8.77-.42 19.38-.94-1.16-37.78-.18-5.95h4.9l-.1 5.4-.68 35.42-.05 2.78 30.27-1.46 21.64-1.05Z" />
    </svg>
  );
}
export function DiscordLogo() {
  return <svg className="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.6 19.6 0 0 0-4.9 1.5C.6 9.1-.3 13.7.1 18.2a19.8 19.8 0 0 0 6 3l1.3-2.1a12.8 12.8 0 0 1-2-1l.5-.4a14 14 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.7 19.7 0 0 0 6-3c.5-5.2-.8-9.8-3.6-13.8zM8 15.4c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.6 8 10.6s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z" /></svg>;
}
export function GitHubLogo() {
  return <svg className="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.9 1.3 3.6 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z" /></svg>;
}
