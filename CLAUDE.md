# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **pnpm**.

- `pnpm dev` — Next.js dev server on http://localhost:3000
- `pnpm build` — production build
- `pnpm start` — serve the production build
- `pnpm lint` — Oxlint across the whole repo (`.oxlintrc.json`). `next build` does not lint, so this is the only lint gate. Two style rules with no native Oxlint version, `react/jsx-sort-props` and `padding-line-between-statements`, run as ESLint plugins inside Oxlint (`jsPlugins`, alpha), via `eslint-plugin-react` (aliased `react-js`) and `@stylistic/eslint-plugin`. Silence a rule with `// oxlint-disable-next-line <rule> -- <reason>`.
- `pnpm format` / `pnpm format:check` — oxfmt (`.oxfmtrc.json`): Prettier-compatible formatting plus Tailwind class sorting (reads `src/app/globals.css`) and import sorting. Markdown and MDX are ignored on purpose. `oxlint` and `oxfmt` are pinned to exact versions; bump them deliberately.
- `pnpm audit:seo` — after `pnpm build`, walks every prerendered page and reports missing titles/canonicals/og:images, titles over 60 chars, descriptions over 150, wrong `<h1>` counts, heading-level jumps, missing skip links, og:image sizes that don't match the file, non-ISO article dates, and missing or unparsable JSON-LD (`scripts/seo-audit.mjs`). Warns only, never fails. Every route gets its head tags from `pageMetadata()` in `src/lib/site-metadata.ts` — the single owner of canonical/OG/Twitter; it drops the " | Daian Scuarissi" suffix from a `<title>` that would pass 60 chars. Structured data comes from `src/lib/structured-data.ts`, rendered with `<JsonLd />`: Person + WebSite on home, BlogPosting on posts, BreadcrumbList everywhere else. `src/app/sitemap.ts` and `src/app/llms.txt/route.ts` read the same `blogSlugs` list the blog does. Posts without an `image` in frontmatter share `public/blog/og-default.jpg` (1200×630). To keep a page out of the index, set `noindex: true` on its entry in `src/lib/routes.ts` (static routes) or in the post's frontmatter; both the page's robots tag and the sitemap filter read that one flag, and the audit warns if they ever disagree.
- `pnpm indexnow` — after a deploy is live, pushes the live sitemap's URLs to IndexNow (Bing, Yandex, DuckDuckGo, Yahoo). `--dry-run` prints the payload. The ownership key is the public `public/<key>.txt` file; it is not a secret.

There is no test runner configured in this project — no Jest, Vitest, or Playwright dependency exists. Don't invent test commands; verify changes by building and running the app.

## Commits and pull requests

Husky is active, so commits run real checks:

- `.husky/pre-commit` → `lint-staged` (`.lintstagedrc.json`): `oxfmt` + `oxlint --fix` on staged JS/TS, `oxfmt` on staged JSON/CSS/YAML. `oxfmt` needs `--no-error-on-unmatched-pattern` there, or a commit whose staged files are all ignored fails.
- `.husky/commit-msg` → `commitlint` with `@commitlint/config-conventional`

Commit messages:

- **One line only.** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, …), no body, no bullet list of changes. Write a subject that explains itself.
- Never mention Claude — no "Generated with Claude Code", no "Co-Authored-By: Claude".
- **Author must be `Daian Scuarissi <scuarissid@gmail.com>`.** A `SessionStart` hook in `.claude/settings.json` sets this, but sandboxes ship with a global `user.name=Claude`, so verify with `git log -1 --format='%an <%ae>'` before pushing.
- If commitlint rejects a message, fix the message; never bypass hooks with `--no-verify`.

Pull requests:

- **Leave the description empty.** The commit message is self-explanatory, so a PR body is redundant. Do not write Summary, What changed, Verification, Test plan, or similar sections.
- Title matches the commit subject.

## Architecture

Next.js 16 App Router portfolio + blog, built with **Turbopack** (the default bundler in 16). React 19, TypeScript (strict), Tailwind CSS v4. Runs on Node 26 (`engines` in `package.json`, which Vercel reads to pick the runtime; `.nvmrc` for local version managers).

Deployed at https://daian-scuarissi.vercel.app/

### Content pipeline

Blog posts are MDX files in `src/content/`, compiled by `@next/mdx` (configured in `next.config.ts`) with `remark-frontmatter` + `remark-mdx-frontmatter` for YAML frontmatter and `rehype-pretty-code`/Shiki (`one-dark-pro`) for syntax highlighting. `mdx-components.tsx` at the repo root supplies the MDX component overrides.

Those plugins are named as **strings** in `next.config.ts`, not imported functions. Turbopack serializes loader options, and a function reference isn't serializable — passing imports there fails the build.

At runtime, `src/lib/mdx.ts` reads the same files off disk with `gray-matter` to pull metadata (title, description, publishedAt, modifiedAt, author, tags, image) for listings and SEO tags. So each post is read two ways: compiled as a component, and parsed as frontmatter.

**Adding a blog post takes three edits, not one:**

1. Create `src/content/<slug>.mdx` with the frontmatter fields above
2. Add the slug to `generateStaticParams()` in `src/app/blog/[slug]/page.tsx`
3. Add the slug to the `blogSlugs` array in `src/lib/mdx.ts` (drives listings/sorting)

`dynamicParams = false` on the blog route, so a slug missing from step 2 renders a 404 no matter that the MDX file exists.

### Layout

- `src/app/` — routes; `layout.tsx`, home `page.tsx`, `blog/`, `frontend-interview-preparation/`, `globals.css`
- `src/components/` — feature components. Non-trivial ones are folders following the `Components/` + `Data/` + `Models/` + `index.tsx` convention (see `src/components/Experience/`): components, static data, and TypeScript types kept side by side.
- `src/styles/components/ui/` — shadcn/ui primitives (new-york style, `components.json`), built on Radix UI + `class-variance-authority` + `tailwind-merge`. Note the non-default location: shadcn aliases point at `@/styles/*`, not `@/components/*`. This project does **not** use NextUI.
- `src/lib/` — `mdx.ts`, `blog-types.ts`, `blog-filters.ts`, `date-utils.ts`, `tag-colors.ts`
- `src/hooks/` — `useDebounce`, `useScrollSpy`
- `helpers/` — interview-prep markdown source, not application code

Path aliases (`tsconfig.json`, `baseUrl: ./src`): `@/components/*`, `@/styles/*`, `@/content/*`, `@/lib/*`, `@/hooks/*`.

### Theming

Light/dark/system via `next-themes`, driven by CSS variables in `src/app/globals.css`. Components must work in both themes.

## UI changes

For front-end work, follow the standards in `context/design-principles.md` and the visual-verification flow in `context/design-review.md` (Playwright MCP: navigate the changed views, screenshot at 1440px, check the console).

Slash commands available in `.claude/commands/`: `/design-review` for comprehensive design validation, `/code-review` for code review.

# Next.js agent instructions

Since Next.js 16.5, `next dev` keeps the version-matched Next.js instructions in `AGENTS.md` and rewrites them on every start. Commit `AGENTS.md` when it changes.

@AGENTS.md
