# Berantas Web Ilegal (Indo) — Scanner

A friendly web tool that helps everyday website owners check whether their site has been **hijacked to carry illegal traffic**, such as online gambling (judol), fake loan sites (pinjol), or digital scams.

Built by a team at the **IMPHNEN Hackathon: Berantas Web Ilegal di Indo** (5–6 December 2026).

> This tool **only scans and reports**. It does not fix your site for you. Fixing the problem is up to the site owner, and blocking is up to the authorities.

---

## Why this exists

Many websites are innocent. A school site, a company profile, or a personal blog can be quietly injected with hidden links or scripts that send visitors to illegal gambling sites. The owner usually does not know, and the site can be blocked or flagged before they even notice.

This tool helps you find out early.

---

## What you can do

1. **Enter a website address** you own or manage (personal site, campus site, or institution site).
2. **Run a scan.** The tool checks whether the site is linked to other domains that look like illegal traffic.
3. **Read the results.** You get a list that starts from your original site and then shows every related domain found.
4. **Download the list** as a `.txt` file so you can filter or share it.
5. **Read the tips.** Practical, legal steps you can take if your site was affected.

---

## Quick start (for users)

You do not need to install anything. Just open the website:

1. Open the website link in your browser.
2. Choose your language (Indonesian or English). The site follows your device language by default.
3. Choose light or dark theme. The site follows your device theme by default.
4. Paste your website address and press **Scan**.
5. Wait for the results, then review or download them.

**Tip:** Enter the full address, for example `https://example.ac.id`.

---

## Understanding the results

| Result | What it means | What to do |
|---|---|---|
| Original site | The address you entered | Check the tips section |
| Related domain | A domain that your site connects to | Review the list and filter |
| Flagged domain | Looks like illegal traffic | Read the tips and contact your host or the authorities |

A flagged result is an **indicator, not a verdict**. Always verify before taking action.

---

## Install and run locally (for developers)

Requirements: Node.js 20 or newer, npm or pnpm.

```bash
# 1. Clone the repository
git clone https://github.com/Kklmfir/imphen_hackathon_5-6des2026.git
cd imphen_hackathon_5-6des2026

# 2. Install dependencies
npm install

# 3. Copy the environment template and fill in the values
cp .env.example .env.local

# 4. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser.

For more technical details, read [DEVELOPER.md](./DEVELOPER.md).

---

## Tips for website owners

If your site was affected:

- **Check your files** for code you do not recognize, especially in templates, plugins, and third-party scripts.
- **Update everything**: your CMS, plugins, themes, and server software.
- **Change passwords** for all admin accounts, and enable two-factor authentication.
- **Contact your hosting provider** and ask for a security review.
- **Report to the authorities** through official channels. Do not try to take down other sites yourself.
- **Keep records**: save screenshots and the scan results before you change anything.

---

## Team and authors

| Name | Role | GitHub |
|---|---|---|
| [Member name] | [Role] | [github.com/username](https://github.com/username) |
| [Member name] | [Role] | [github.com/username](https://github.com/username) |
| [Member name] | [Role] | [github.com/username](https://github.com/username) |
| [Member name] | [Role] | [github.com/username](https://github.com/username) |

Team repository: [Kklmfir/imphen_hackathon_5-6des2026](https://github.com/Kklmfir/imphen_hackathon_5-6des2026)

---

## Important notes

- Only scan websites you own or have permission to check.
- Scanning is for awareness and early detection. It is not a legal finding.
- Do not use this tool to attack, probe, or access systems without authorization.
- This project follows the rules of the IMPHNEN hackathon and applicable Indonesian law.

---

## License

[Choose a license, for example MIT]

## Acknowledgements

- IMPHNEN, for organizing the hackathon.
- AMD and Netra Runtime, sponsors of the event.
