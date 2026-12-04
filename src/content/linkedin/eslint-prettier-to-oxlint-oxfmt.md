# LinkedIn Post: Goodbye ESLint and Prettier: 10x Faster Linting

**Published:** 2026-12-02
**Blog URL:** <https://daian-scuarissi.vercel.app/blog/eslint-prettier-to-oxlint-oxfmt>

---

## Post Content

🧑‍💻 Goodbye ESLint and Prettier. I moved my portfolio to Oxlint and oxfmt and measured both setups on the same machine:

→ Linter: 5.85s → 0.58s (10x faster)
→ pnpm lint: 6.7s → 0.86s
→ Format check: 0.92s → 0.33s
→ devDependencies: 30 → 18
→ Lint and format packages: 16 → 4

Same warnings caught as before, and 15 before/after screenshots of the site came out pixel-identical.

The migration was mostly one command: npx @oxlint/migrate read my 200-line ESLint config and translated 102 rules for me. Formatting, Tailwind class sorting and import sorting now live in a single oxfmt config file.

Configs, numbers and the full migration: <https://daian-scuarissi.vercel.app/blog/eslint-prettier-to-oxlint-oxfmt>

Have you tried Oxlint yet? Curious how it does on bigger codebases.

---

**Hashtags:**
#JavaScript #TypeScript #WebDevelopment #Frontend #DeveloperExperience #Tooling #NextJS #CodeQuality

---

## Engagement Strategy

- **Hook:** "Goodbye ESLint and Prettier" plus measured numbers in the first lines
- **Value:** Concrete before/after figures, led by the 10x linter speedup
- **Credibility:** Same warnings and pixel-identical screenshots show nothing was lost
- **Ease:** One migration command lowers the bar for readers to try it
- **CTA:** Open question inviting people to share their own Oxlint results

## Character Count

Approximately 850 characters (within LinkedIn's 3,000 limit)

## Optimal Posting Time

- Tuesday-Thursday: 8-10 AM or 12-2 PM (EST)
- Avoid Mondays and Fridays
