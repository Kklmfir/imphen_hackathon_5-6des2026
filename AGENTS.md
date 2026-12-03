# AGENTS.md — Instructions for AI coding assistants

You are working on the **Berantas Web Ilegal (Indo) scanner**, built for the IMPHNEN hackathon (5–6 December 2026). This file is your binding guide. Read it fully before any change. Follow it in every session.

Related docs:
- `README.md`: user-facing guide.
- `DEVELOPER.md`: full product rules, tech stack, design system, and workflow. This file summarizes the rules you must enforce. When in doubt, `DEVELOPER.md` wins, then ask the human.

---

## 0. Operating principles

1. **Plan before you build.** For any non-trivial change, write a short plan (goal, files touched, risks, tests) and wait for the human to approve it.
2. **Stay in scope.** Do only what was asked. Do not refactor, rename, or restyle unrelated code.
3. **Respect product rules.** Never break a rule in section 1. If a request conflicts with a rule, stop and explain the conflict.
4. **Ask when unsure.** Prefer a question over a guess for product behavior, security, or legal wording.
5. **Verify your work.** Run lint, typecheck, tests, and build. Report results honestly. Never claim something passes if you did not run it.
6. **Keep docs in sync.** If behavior, tokens, or rules change, update `README.md`, `DEVELOPER.md`, and this file in the same change.
7. **Language of docs.** All `.md` files are written in English, plain and clear for both humans and machines.

---

## 1. Non-negotiable product rules

| # | Rule |
|---|---|
| R1 | The tool **scans and reports only**. Never edit, clean, or take down a target site. |
| R2 | Plain language for non-experts in all UI text. |
| R3 | Two locales: `id` and `en`. Default from browser language (`id` → Indonesian, anything else → English). User can override and the choice is saved. |
| R4 | Two themes: `light` and `dark`. Default from OS (`prefers-color-scheme`). User can override and the choice is saved. |
| R5 | Results are a list: original site first, then all related domains, stable order. |
| R6 | Users can export the full result as `.txt`. |
| R7 | Use "flagged" or "indicator" wording. Never state a site is illegal as a verdict. |
| R8 | Tips must be lawful steps for the site owner only. |
| R9 | Scanner fetches only public information about the submitted domain. No login, exploitation, or port scanning. |
| R10 | Follow IMPHNEN hackathon rules (one valid entry = one point, duplicates not counted, sensitive findings through a secure reporting path). |

---

## 2. Hard prohibitions

Never do any of the following, even if asked:

- Add hacking, exploitation, brute force, credential testing, or port scanning features.
- Fetch private, loopback, or link-local addresses. Always validate after DNS resolution (SSRF protection).
- Remove or weaken rate limits, timeouts, size limits, or redirect limits.
- Execute or `eval` fetched content. Treat all scanned content as untrusted data.
- Hard-code secrets, API keys, or real credentials. Use environment variables and `.env.example`.
- Commit `.env.local` or any real secret.
- Write user-facing strings directly in components. Use dictionary keys.
- Add a verdict-style message such as "this site is illegal" (see R7).
- Add dependencies without stating the reason and checking license and maintenance status.
- Bypass the pre-merge checklist or skip tests to make a build pass.

---

## 3. Tech stack (do not change without approval)

- Next.js (App Router, TypeScript), deployed on Vercel.
- Tailwind CSS with CSS variables for theme tokens.
- Google Fonts: **Playpen Sans** (headings) and **Chilanka** (body).
- Zod for input validation.
- Vitest for unit tests, Playwright for e2e.
- ESLint and Prettier.
- GitHub Actions for CI, Vercel for deploy.

If the stack is still marked "proposed" in `DEVELOPER.md`, confirm with the human before scaffolding.

---

## 4. Design tokens (use exactly these)

### Palette (retro)

| Token | Hex |
|---|---|
| `--retro-100` | `#EDE0D4` |
| `--retro-200` | `#E6CCB2` |
| `--retro-300` | `#D7C1B2` |
| `--retro-400` | `#CDB19F` |
| `--retro-500` | `#C09D87` |
| `--retro-600` | `#DDB892` |
| `--retro-700` | `#B08968` |
| `--retro-800` | `#B08569` |
| `--retro-900` | `#9C6644` |
| `--retro-950` | `#7F5539` |

### Derived dark tokens (only these, documented as derived)

| Token | Hex |
|---|---|
| `--dark-bg` | `#2B1F16` |
| `--dark-surface` | `#3A2A1E` |
| `--dark-border` | `#5A4232` |

### Semantic mapping

Light: `--bg` = retro-100, `--surface` = retro-200, `--border` = retro-300, `--text` = retro-950, `--text-muted` = retro-900, `--accent` = retro-900, `--accent-hover` = retro-800, `--button-secondary` = retro-700.

Dark: `--bg` = dark-bg, `--surface` = dark-surface, `--border` = dark-border, `--text` = retro-200, `--text-muted` = retro-400, `--accent` = retro-600, `--accent-hover` = retro-500, `--button-secondary` = retro-700.

Never invent new colors. If a new color seems necessary, propose it and ask first.

### Typography

- Headings: Playpen Sans, weights 500–700.
- Body and UI: Chilanka.
- Always include a system fallback. Use `font-display: swap`.

### Contrast

Every text and background pair must meet WCAG AA (4.5:1 for normal text). Check both themes.

---

## 5. Localization workflow

1. Add every new user-facing string to **both** `locales/id.json` and `locales/en.json`.
2. Use dot-separated keys by feature (`scan.form.submit`).
3. Keep the Indonesian text natural and friendly. Use "kamu" style, not formal "Anda", unless the context requires formal wording.
4. Run the key parity check. Do not merge if keys are missing in either file.

---

## 6. Scanning behavior

Pipeline:

```
validate → normalize → safe fetch → analyze → build graph → render list → export TXT
```

- **Validate** with the rules in `DEVELOPER.md` section 1 (http/https, no port, no credentials, no IP, no localhost, max 300 characters, one domain per entry).
- **Normalize** by stripping `http`/`https`, `www.`, query, fragment, and trailing slash; lowercase the domain only.
- **Safe fetch** must enforce timeout, size limit, redirect limit (each hop re-validated), and SSRF blocking.
- **Analysis** lives in its own module, with one file per detector and a unit test for each.
- **Result list** starts at the root, then related domains sorted by depth, then alphabetically.
- **TXT export** follows the format in `DEVELOPER.md` section 6.2.

---

## 7. Coding standards

- TypeScript strict mode. No `any` unless justified in a comment.
- Small, pure functions for normalization and detection. Easy to test.
- Components: one responsibility each. Name by feature.
- No dead code, no commented-out blocks.
- Handle errors explicitly. Return typed results, not silent failures.
- Log without personal data. Never log full response bodies.

---

## 8. Git and workflow

- Work on a feature branch (`feat/`, `fix/`, `docs/`). Never commit directly to `main`.
- Conventional Commits: `feat(scope): ...`, `fix(scope): ...`, `docs(scope): ...`.
- Small commits, each one passing lint and tests.
- Open a PR with: what changed, why, how it was tested, and any rule impact.

---

## 9. Verification before you report done

Run and report results for:

1. `lint`
2. `typecheck`
3. `test` (unit)
4. `build`
5. i18n key parity check
6. Manual check: both themes, both locales, mobile width 360px

If you could not run a check, say so clearly. Do not guess.

---

## 10. How to start a session (checklist for AI)

1. Read `AGENTS.md` (this file) and `DEVELOPER.md`.
2. Read the task. Identify which rules in section 1 apply.
3. Write a short plan and wait for approval.
4. Implement in small steps.
5. Verify (section 9).
6. Update docs if behavior changed.
7. Summarize what changed, what was verified, and what remains open.

---

## 11. When to stop and ask

Stop and ask the human before:

- Changing any rule in section 1 or the tech stack.
- Adding a new external service, API key, or paid dependency.
- Choosing wording for legal or public-facing statements.
- Adding any feature that stores user data or scan history.
- Any change that touches SSRF protection, rate limits, or secrets handling.
- Any ambiguity about hackathon rules or deadlines (submit closes 6 December 2026, 00.00 WIB).
