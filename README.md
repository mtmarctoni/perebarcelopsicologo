# perebarcelopsicologo.com

The website of Pere Barceló, a sports psychologist in Mallorca who works online
with athletes. I built it in 2025, and I still run it.

**[Open the website](https://perebarcelopsicologo.com)**

![The home page on a computer and on a phone. The headline says in Spanish: you train well, but when you compete, something changes.](.github/website.webp)

## What visitors can do

- See how the sessions work and who they are for, in Spanish or Catalan.
- Pick a day and an hour for a free first session, in the calendar on the contact
  page.
- Choose a light or a dark page, and decide about cookies.

## How it is built

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and next-intl, on
Vercel. Every page is made at build time, so it opens fast.

- **The text does not wait for JavaScript.** It is in the page when the page
  arrives, and the motion is plain CSS. There is no motion for people who ask
  their device for less of it.
- **Search engines see both languages.** Each page points to its translation.
  Tests compare the addresses, the descriptions and the sitemap.
- **Consent comes first.** Google Tag Manager starts with every permission denied.
  This changes only when the visitor accepts the cookies.
- **Old links still work.** The addresses of the earlier site lead to the new one.
- **The live site is measured.** GitHub runs Lighthouse on it after each
  production deploy.

## Run it locally

You need Node.js 24 or newer and pnpm 11.

```bash
pnpm install
pnpm dev     # http://localhost:3000
```

It starts without any settings. [.env.example](.env.example) explains the
optional ones: the booking calendar, Google Tag Manager and Google Search Console.
With the Vercel CLI, `pnpm env:pull` copies them from Vercel into `.env.local`,
and `pnpm env:push production .env.production` sends a file back.

## Checks

| Command                 | What it checks                                                                |
| ----------------------- | ----------------------------------------------------------------------------- |
| `pnpm lint`             | Style, and that the validation library `zod` never reaches the browser        |
| `pnpm type-check`       | Types                                                                         |
| `pnpm test`             | Unit tests                                                                    |
| `pnpm test:e2e`         | Browser tests: cookies, languages, motion, contrast, pages without JavaScript |
| `pnpm build`            | The production build                                                          |
| `pnpm lighthouse:check` | Lighthouse on a local production build                                        |

`pnpm check` runs the checks before a push in one command, without the browser
tests and Lighthouse.

## From a change to the live site

Each pull request gets its own preview on Vercel. A merge into `main` goes live.
The version and the
[release notes](https://github.com/mtmarctoni/perebarcelopsicologo/releases) come
from the commit messages. [AGENTS.md](AGENTS.md) has the rules for branches,
commits and releases.

## License

All rights reserved. The code is public to read, but it is not free to use. See
[LICENSE.md](LICENSE.md).
