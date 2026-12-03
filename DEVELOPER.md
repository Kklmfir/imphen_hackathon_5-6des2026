# Developer Guide

This document is for developers who maintain or extend the Berantas Web Ilegal scanner. Read it before you change code, design, or content.

Repository: https://github.com/Kklmfir/imphen_hackathon_5-6des2026

---

## 1. Product rules (must not break)

These rules define the product. Do not change them without a team decision.

| # | Rule | Detail |
|---|---|---|
| R1 | Scan only, do not remediate | The tool detects and reports. It never edits, cleans, or takes down the target site. |
| R2 | Friendly for non-experts | Plain language. Avoid jargon in UI text. Explain technical terms when they appear. |
| R3 | Adaptive language | Two languages: Indonesian (`id`) and English (`en`). See section 4. |
| R4 | Adaptive theme | Two themes: light and dark. See section 5. |
| R5 | Scan results as a list | Show the original site first, then all related domains, in a deterministic order. |
| R6 | Export to TXT | Users can download the full result as a `.txt` file for filtering. |
| R7 | Indicators, not verdicts | Wording must say "flagged" or "indicator", never "this site is illegal". |
| R8 | Tips are legal only | Recommendations must be lawful steps for the site owner (clean up, update, contact host, report to authorities). |
| R9 | Authorized scope | The scanner only fetches public information about the submitted domain. No login, no exploitation, no port scanning. |
| R10 | Hackathon compliance | Follow the IMPHNEN rules: one valid entry = one point; duplicates are not counted; sensitive findings go through a secure reporting procedure. |

### Input and URL rules

Entries are validated before processing. These rules match the IMPHNEN entry rules:

- One link or domain per submission.
- Only `http` or `https`, no port, no username or password.
- No IP addresses and no `localhost`.
- Maximum 300 characters.
- URL normalization (for duplicate detection) strips: `http`/`https`, `www.`, uppercase in the domain name, query after `?`, fragment after `#`, and a trailing slash. Path is kept and is case-sensitive.

Normalization examples (from the IMPHNEN rules page):

| Input | Normalized |
|---|---|
| `https://www.TokoBudi.id/tokobudi.id` | `tokobudi.id/tokobudi.id` |
| `http://TOKOBUDI.id/?utm=ig#promo` | `tokobudi.id` |
| `tokobudi.id/produk` | `tokobudi.id/produk` |
| `blog.tokobudi.id` | `blog.tokobudi.id` |

### Security rules for the scanner

The scanner fetches user-supplied URLs, so it must be hardened:

- Block private, loopback, and link-local addresses after DNS resolution (prevents SSRF).
- Enforce request timeouts and a maximum response size.
- Limit redirects (for example, 5 hops) and re-validate each hop against the same rules.
- Rate-limit requests per IP and per target domain.
- Never execute fetched content. Parse it as data only.
- Store no personal data beyond what is required for the result.

---

## 2. Tech stack

> Status: proposed. Confirm with the team before the first commit.

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js (App Router, TypeScript) | Works well on Vercel, supports server routes and i18n routing |
| Hosting | Vercel | Team decision. Also used as the submission link |
| Styling | Tailwind CSS + CSS variables | Fast theming with design tokens |
| Fonts | Google Fonts: Playpen Sans, Chilanka | Retro, informal feel (section 3) |
| i18n | `next-intl` or a small dictionary module | Two locales, typed keys |
| Theme | `next-themes` or a CSS `prefers-color-scheme` + manual toggle | Adaptive theme with user override |
| Validation | Zod | Shared schema for input rules |
| Testing | Vitest (unit), Playwright (e2e) | Covers normalization and UI flows |
| Lint and format | ESLint, Prettier | Consistency |
| CI/CD | GitHub Actions: lint, test, build, then Vercel deploy | See section 7 |
| Package manager | pnpm (or npm, pick one and lock it) | Reproducible installs |

Node.js 20 or newer.

---

## 3. Design system

### 3.1 Style direction

**Retro**: warm, soft, slightly playful. Friendly enough that the tool does not feel like a government or security dashboard. Avoid sharp, cold, or corporate visuals.

### 3.2 Color palette

Source: https://coolors.co/palette/ede0d4-e6ccb2-ddb892-b08968-7f5539-9c6644-b08569-c09d87-cdb19f-d7c1b2

| Token | Hex | Suggested role |
|---|---|---|
| `--retro-100` | `#EDE0D4` | Light background |
| `--retro-200` | `#E6CCB2` | Light surface, cards |
| `--retro-300` | `#D7C1B2` | Light borders, subtle fills |
| `--retro-400` | `#CDB19F` | Dividers, disabled states |
| `--retro-500` | `#C09D87` | Secondary accents |
| `--retro-600` | `#DDB892` | Highlight, badges |
| `--retro-700` | `#B08968` | Buttons (secondary), icons |
| `--retro-800` | `#B08569` | Hover states |
| `--retro-900` | `#9C6644` | Primary accent, links |
| `--retro-950` | `#7F5539` | Primary text (light theme), headings |

Ordering is by approximate lightness. Verify the final ordering in code review.

#### Derived colors (not in the palette, add with care)

Dark theme needs darker surfaces than the palette provides. Add these derived tokens and document them as derived:

| Token | Hex | Role |
|---|---|---|
| `--dark-bg` | `#2B1F16` | Dark background (derived from `#7F5539`, darkened) |
| `--dark-surface` | `#3A2A1E` | Dark cards |
| `--dark-border` | `#5A4232` | Dark borders |

### 3.3 Theme tokens

Define tokens on `:root` for light, and override them for dark.

| Token | Light | Dark |
|---|---|---|
| `--bg` | `--retro-100` | `--dark-bg` |
| `--surface` | `--retro-200` | `--dark-surface` |
| `--border` | `--retro-300` | `--dark-border` |
| `--text` | `--retro-950` | `--retro-200` |
| `--text-muted` | `--retro-900` | `--retro-400` |
| `--accent` | `--retro-900` | `--retro-600` |
| `--accent-hover` | `--retro-800` | `--retro-500` |
| `--button-secondary` | `--retro-700` | `--retro-700` |

### 3.4 Contrast

- Body text must meet WCAG AA (contrast 4.5:1 for normal text).
- Check every token pair with a contrast tool before merging.
- Light theme `--retro-950` on `--retro-100` is approximately 4.9:1 and passes AA for normal text.
- Dark theme must be tested separately. Do not assume a light-theme pair works in dark mode.

### 3.5 Typography

| Use | Font | Notes |
|---|---|---|
| Headings | Playpen Sans | Playful, handwritten feel. Use weights 500–700. |
| Body and UI | Chilanka | Informal, friendly. Test readability at small sizes. |

Load both from Google Fonts with `font-display: swap`. Provide a system fallback stack.

### 3.6 Layout and components

- Mobile first. Support a 360px width.
- Keep components small and reusable: `ScanForm`, `ResultList`, `ResultItem`, `TipsPanel`, `LanguageSwitch`, `ThemeSwitch`, `ExportButton`.
- Use rounded corners and soft shadows to match the retro feel. Avoid harsh borders.

---

## 4. Internationalization (i18n)

### 4.1 Rules

1. Supported locales: `id` (Indonesian) and `en` (English).
2. **Default locale** is detected from the browser or OS setting (`navigator.languages`):
   - If the primary language is Indonesian (`id`), use `id`.
   - Any other language, use `en`.
3. Users can switch the language manually. The choice is saved (cookie or localStorage) and overrides the default.
4. All user-facing strings live in dictionary files: `locales/id.json` and `locales/en.json`. Never hard-code text in components.
5. Keys must exist in both files. CI fails if a key is missing in either locale.
6. Dates, numbers, and times use the locale format.

### 4.2 Key naming

Use dot-separated keys by feature, for example `scan.form.submit`, `result.flag.label`, `tips.update.title`.

---

## 5. Theme (light and dark)

### 5.1 Rules

1. Supported themes: `light` and `dark`.
2. **Default theme** follows the OS setting (`prefers-color-scheme`).
3. Users can override the theme manually. The choice is saved and overrides the default.
4. Apply theme before first paint to avoid a flash of the wrong theme.
5. Respect `prefers-reduced-motion` for any animation.

---

## 6. Scanning logic (product behavior)

### 6.1 Flow

```
input → validate → normalize → fetch (safe) → analyze → build graph → render list → export TXT
```

1. **Validate** the input (section 1).
2. **Normalize** the URL for comparison and display.
3. **Fetch** the target safely (section 1, security rules).
4. **Analyze** the response for signals of hidden traffic redirection. Examples: injected external links, hidden iframes, suspicious script sources, redirect chains. Keep the rule set in one module so it can be reviewed and tested.
5. **Build a result graph**: the original site as the root, then related domains with their relationship (for example, "linked from", "redirected to", "loaded script from").
6. **Render** a flat, ordered list: root first, then related domains in a stable order (sort by depth, then alphabetically).
7. **Export** the list as TXT with one entry per line and a header with the scan time and locale.

### 6.2 Output format (TXT export)

```
# Scan report
# Target: <normalized target>
# Scanned at: <ISO 8601 timestamp>
# Locale: <id|en>

[ROOT]  <normalized target>
[DEPTH 1]  <related domain>  |  status: <flagged|related>  |  signal: <short reason>
[DEPTH 1]  <related domain>  |  status: <flagged|related>  |  signal: <short reason>
...
```

### 6.3 Wording rules (R7)

| Avoid | Use |
|---|---|
| "This site is illegal" | "This domain was flagged for possible illegal traffic" |
| "Hacked" | "A possible hidden link was found" |
| "Remove it now" | "Review the list and contact your host" |

---

## 7. Development workflow

### 7.1 Branching

- `main`: production, protected. Deploys to Vercel.
- `develop`: integration branch (optional for hackathon).
- `feat/<short-name>`, `fix/<short-name>`, `docs/<short-name>`: short-lived branches.

### 7.2 Commits

Use Conventional Commits:

```
feat(scan): add redirect chain detection
fix(i18n): fall back to en when id key is missing
docs(readme): add install steps
```

### 7.3 CI/CD pipeline (GitHub Actions)

| Stage | Trigger | Steps |
|---|---|---|
| CI | Pull request | Install, lint, typecheck, unit tests, build |
| E2E | Pull request (optional) | Playwright on preview deployment |
| Preview | Pull request | Vercel preview URL (commented on the PR) |
| Production | Push to `main` | Vercel production deploy |

Required checks before merge: lint, typecheck, unit tests, build, and i18n key parity (section 4.1, rule 5).

### 7.4 Environment variables

Document every variable in `.env.example`. Never commit real secrets.

| Variable | Purpose | Required |
|---|---|---|
| `NEXT_PUBLIC_APP_NAME` | Display name | No |
| `SCAN_TIMEOUT_MS` | Fetch timeout | No (default 8000) |
| `SCAN_MAX_REDIRECTS` | Redirect hop limit | No (default 5) |
| `SCAN_MAX_BYTES` | Response size limit | No (default 2 MB) |
| `RATE_LIMIT_PER_MIN` | Requests per IP per minute | No (default 10) |

---

## 8. Quality checklist (before every merge)

- [ ] Rules R1–R10 still hold (section 1).
- [ ] No hard-coded user-facing text. All strings use dictionary keys.
- [ ] `id` and `en` dictionaries have the same keys.
- [ ] Both themes checked, and contrast meets WCAG AA.
- [ ] Fonts loaded as specified (Playpen Sans for headings, Chilanka for body).
- [ ] Input validation matches section 1.
- [ ] SSRF protections still active (section 1, security rules).
- [ ] TXT export opens correctly and matches section 6.2.
- [ ] Wording avoids verdicts (R7).
- [ ] README.md and this file updated if behavior changed.

---

## 9. Future development

Keep these in mind when designing new features:

- More signal detectors (keep each detector in its own module with tests).
- Scan history (only if privacy rules are defined first).
- Accessibility audit (keyboard navigation, screen reader labels).
- Additional locales. Add a new dictionary file and update section 4.

Any new feature that changes a product rule in section 1 needs a team decision and an update to this file first.
