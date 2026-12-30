# OpenSmash website

The site of [OpenSmash-Ultimate](https://github.com/OpenSmash-Ultimate/OpenSmash-Ultimate), for opensmashultimate.com. Next.js, React and TypeScript, exported as plain files: it needs no server.

```
npm install
npm run build     # writes out/
npm start         # http://localhost:3000, on this computer only
npm test          # after a build
npm run types
npm run dev       # while editing
```

- **Links, downloads, data and sign-in addresses:** `lib/config.ts`. A system's download goes live by setting its `ready` to `true` there; downloads always point to GitHub's latest *stable* release.
- **Live counts and the GSP archive** are files written by a job in another repository (`DATA_BASE`, `GSP_ARCHIVE_URL`). The same job for this repository is ready and off: `.github/workflows/live-data.yml` says how to turn it on. The mastery board comes from the accounts service, read only and as seldom as possible: a hundred rows at a time, kept for five minutes in the tab (`lib/mastery.ts`). It lives at `/gmpleaderboard/`; `/leaderboard/` only leads there. The Competitive page reads SSBU Arena's first ten and its ranks from the same place (`lib/ranked.ts`), two requests a visit.
- **Sign-in** is OAuth with PKCE on account.opensmashultimate.com. `SITE_URL + "auth/callback/"` must be registered there.
- **Look:** `app/site.css`, with the launcher's own values. The home lies on one ground (`Ground`, components/Shell.tsx) whose colour changes on the way down; its movement is `components/Motion.tsx`. Only the hero is slanted, down to its ribbon (`--tilt`). Beside its title is the emblem, alive (`components/Emblem.tsx`, and "the emblem" in site.css): it slams together, stands still for who asks for less motion and while out of sight. The room between things has one scale: `--gap`, `--mid`, `--space`, `--room`. `app/assets.css` (fonts and grounds) is made by `scripts/css-assets.mjs`.
- **Few requests:** plain `<a>` links instead of `next/link`, one style sheet, two scripts and one icon sheet a page. `tests/site.test.mjs` keeps it so.
- **Headers and hosting:** Vercel is the default host (`vercel.json` sends HTTP security headers, trailing slashes, and skips deploying `data`). To build for **GitHub Pages** instead, run `DEPLOY_TARGET=pages npm run build` (copies `public/CNAME` and `public/.nojekyll`, injects the CSP `<meta>` tag, and names GitHub Pages on `/privacy/`). `.github/workflows/pages.yml` is ready and off until repo variable `PAGES_DEPLOY=on` (all actions pinned to commit SHAs). GitHub Pages cannot send custom HTTP headers, so `frame-ancestors`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy` header, and `Permissions-Policy` are not sent there. A new outside address must be added to both `vercel.json` and `CSP_META` in `lib/config.ts`.

Code: GPL-3.0-or-later. Some texts come from the earlier site by Denkishi, same licence. Fighter stock icons by Max_Hamm. Font: M PLUS 1p, SIL Open Font License.
