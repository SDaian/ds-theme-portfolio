# LinkedIn Post: Goodbye ESLint and Prettier: 10x Faster Linting

**Published:** 2026-12-02
**Blog URL:** <https://daian-scuarissi.vercel.app/blog/eslint-prettier-to-oxlint-oxfmt>

---

## Post Content

I replaced ESLint and Prettier with Oxlint and oxfmt on my portfolio this week. Husky, lint-staged and commitlint stayed. Before and after, same machine, same files:

→ Linter alone: 5.85s → 0.58s
→ pnpm lint: 6.7s → 0.86s
→ Format check: 0.92s → 0.33s
→ devDependencies: 30 → 18
→ Lint and format packages: 16 → 4

The linter alone runs about 10x faster, 7.8x through pnpm lint. Oxlint reported the same warnings ESLint did, and 15 before/after screenshots of the site came out pixel-identical.

**What surprised me:**

1. **Two style rules cost more than a hundred.** Oxlint runs 100+ rules natively in 122ms. Two rules it doesn't have natively (JSX prop sorting and blank lines between statements) still run as ESLint plugins inside Oxlint, and they take about 450ms on their own.

2. **My old setup had two Prettier configs that disagreed.** .prettierrc said one trailing comma style, the Prettier rule inside ESLint said another, and lint-staged ran both on every commit. The Tailwind plugin also never knew where the v4 stylesheet was, so custom classes were sorted wrong. oxfmt replaced all of that with one file.

3. **Fewer packages, same disk size.** 122 fewer packages in the lockfile, but node_modules went from 768 MB to 763 MB. The native binaries ship for both glibc and musl.

The tradeoff: Oxlint's ESLint plugin support is alpha and oxfmt is pre-1.0, so both are pinned to exact versions.

Full write-up with the configs, the migration command, and the two false positives Oxlint raised: <https://daian-scuarissi.vercel.app/blog/eslint-prettier-to-oxlint-oxfmt>

Has anyone moved a larger codebase to Oxlint yet? Curious which ESLint plugins kept you from switching.

---

**Hashtags:**
#JavaScript #TypeScript #WebDevelopment #Frontend #DeveloperExperience #Tooling #NextJS #CodeQuality

---

## Engagement Strategy

- **Hook:** Measured before/after numbers in the first lines, not an announcement
- **Value:** The three findings readers won't see in the release notes, including the config conflict
- **Credibility:** The disk size number that didn't improve shows the figures weren't cherry-picked
- **CTA:** Open question about which ESLint plugins block a migration

## Character Count

Approximately 1,700 characters (within LinkedIn's 3,000 limit)

## Optimal Posting Time

- Tuesday-Thursday: 8-10 AM or 12-2 PM (EST)
- Avoid Mondays and Fridays
