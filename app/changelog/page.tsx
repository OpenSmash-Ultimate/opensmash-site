import { Ground, Shell } from "@/components/Shell";
import { GitHubLogo, Mark } from "@/components/Mark";
import { Motion } from "@/components/Motion";
import { CHANGELOG, type ChangeEntry } from "@/lib/changelog";
import { RELEASES_URL } from "@/lib/config";
import { meta } from "@/lib/meta";

export const metadata = meta("changelog/", "Changelog | OpenSmash Ultimate", "Release notes for OpenSmash-Ultimate, from the latest 0.6.4 release back to 0.4.0, measured on our own computers.");

function EntryDetails({ entry, open }: { entry: ChangeEntry; open: boolean }) {
  return (
    <details className={"sheet log-entry" + (open ? " log-latest" : "")} open={open} data-in="">
      <summary className="log-sum">
        <span className="log-ver">{entry.version}</span>
        {open && <span className="log-badge">Latest</span>}
        <span className="log-date">{entry.date}</span>
        <span className="log-chev" aria-hidden="true" />
      </summary>
      <div className="log-body">
        <p className="log-lead">{entry.summary}</p>
        <ul className="log-list">
          {entry.highlights.map((item) => <li key={item}>{item}</li>)}
        </ul>
        {entry.platformStats && (
          <section className="log-block" aria-labelledby={`plat-${entry.version}`}>
            <h2 id={`plat-${entry.version}`}>Setup, disk and memory</h2>
            <p className="note">Measured on our own computers: Windows 6-core PC, MacBook Air M4 (16 GB), Linux 4-core PC. 1 GB = 1,000,000,000 bytes; peak RAM measured on v0.6.4-rc.6.</p>
            <div className="scroll" tabIndex={0} role="region" aria-label="Setup, disk and memory numbers">
              <table className="board log-table">
                <thead><tr><th scope="col">Measure</th><th scope="col" className="num">Before</th><th scope="col" className="num">Windows</th><th scope="col" className="num">macOS</th><th scope="col" className="num">Linux</th></tr></thead>
                <tbody>
                  {entry.platformStats.map((r) => (
                    <tr key={r.metric}>
                      <td className="log-label">{r.metric}</td>
                      <td className="num thin">{r.before}</td>
                      <td className="num">{r.windows}</td>
                      <td className="num">{r.macos}</td>
                      <td className="num">{r.linux}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {entry.frameStats && (
          <section className="log-block" aria-labelledby={`ft-${entry.version}`}>
            <h2 id={`ft-${entry.version}`}>Online frame time on Windows</h2>
            <p className="note">Mean time per frame across a whole online rollback fight, measured on our own Windows PC (AMD Ryzen 5 3600).</p>
            <div className="scroll" tabIndex={0} role="region" aria-label="Windows online frame time numbers">
              <table className="board log-table">
                <thead><tr><th scope="col">Match</th><th scope="col" className="num">Before</th><th scope="col" className="num">0.6.4</th></tr></thead>
                <tbody>
                  {entry.frameStats.map((r) => (
                    <tr key={r.label}>
                      <td className="log-label">{r.label}</td>
                      <td className="num thin">{r.before}</td>
                      <td className="num">{r.now}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {entry.groups && (
          <div className="log-groups">
            {entry.groups.map((g) => (
              <section key={g.title} className="log-group">
                <h2>{g.title}</h2>
                <ul className="log-list">
                  {g.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>
            ))}
          </div>
        )}
        <p className="log-link"><a href={`${RELEASES_URL}/tag/${entry.tag}`} rel="noopener">Full {entry.version} release notes on GitHub</a></p>
      </div>
    </details>
  );
}

export default function Page() {
  return (
    <Shell page="changelog">
      <Ground className="blue" />
      <div className="duel wrap c-blue log-page">
        <h1 className="big">Changelog</h1>
        <p className="slab says">What changed in each public release of OpenSmash-Ultimate. No pre-releases or release candidates.</p>
        <div className="calls">
          <a className="slab dark" href={RELEASES_URL} rel="noopener"><GitHubLogo /><span>All releases on GitHub</span></a>
          <a className="slab dark" href="/#install"><Mark name="get" /><span>Download {CHANGELOG[0].version}</span></a>
        </div>
        <div className="log-stack">
          {CHANGELOG.map((entry, i) => <EntryDetails key={entry.version} entry={entry} open={i === 0} />)}
        </div>
      </div>
      <Motion />
    </Shell>
  );
}
