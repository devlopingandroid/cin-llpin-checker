# CIN & LLPIN Desk

An independent FileSure technical assignment prototype for CAs, lawyers, and business owners. Paste one CIN or LLPIN per line, check its format, and inspect the encoded fields or actionable errors. This is not an official FileSure or MCA product.

**Live:** https://devlopingandroid.github.io/cin-llpin-checker/

**Mirror:** https://cin-llpin-desk-checker.inquisitivecaribou128.chatgpt.site

**Public source:** https://github.com/devlopingandroid/cin-llpin-checker

## Run locally

Install Node.js 20 or later. There are no packages to install and no build step.

```sh
npm start
```

Open http://127.0.0.1:4173. Stop the server with Ctrl+C. Serve `dist/` over HTTP; opening `index.html` directly as a file can block JavaScript modules.

```sh
npm test
```

Tests use Node's built-in test runner and a fixed year (2026), rather than relying on the computer's date. The website uses the device's current year. See [verification notes](docs/VERIFICATION.md) for the checks actually performed.

## Project map

| File | Purpose |
| --- | --- |
| `dist/index.html` | Semantic page structure, input form, explanatory content |
| `dist/styles.css` | Responsive layout, colours, focus styles |
| `dist/validator.js` | Pure validation and batch functions; supported code tables |
| `dist/app.js` | Input events, safe rendering, filtering and pagination |
| `tests/validator.test.js` | Meaningful validation tests and historical regressions |
| `server.js` | Dependency-free local development server |
| `docs/RESEARCH.md` | Rule decisions, sources and uncertainty |
| `docs/REQUIREMENTS.md` | PDF requirement checklist |
| `docs/DEVELOPMENT_LOG.md` | Decisions, actual mistakes and corrections |
| `docs/CODE_WALKTHROUGH.md` | Beginner explanation and interview practice |

## Validation contract

**Format valid does not mean record verified.** No MCA lookup is performed. The app does not return company names, active status, ownership verification, or live registered-office details.

CIN positions (1-based): `L/U` + five industry digits + two-letter state/jurisdiction + four-digit year + three-letter classification + six registration digits. The app checks researched code tables. It retains historical codes such as OR, UR, PN, DN and DD. A non-zero year through the supplied current year is accepted; a year earlier than 1857 receives a caution rather than an invented legal cutoff. Industry and registration allocations are not verified. Leading zeroes stay intact.

Domestic LLPIN: `AAA-1234`, eight characters including the ASCII hyphen. State, year and listing information say **Not encoded in LLPIN**. The four-digit suffix is labelled a number segment, not a verified registration record. FLLPIN is a separate identifier; a recognised foreign-LLP-like pattern is explained as unsupported. No other domestic variant was authoritatively established in the research.

Supported company classifications: PLC, PTC, OPC, NPL, GOI, SGC, FTC, FLC, GAP, GAT, ULL, ULT and the legacy description PUB. FLC has conflicting descriptions across sources and is deliberately displayed without an asserted meaning. PUB has a legacy-source caution. Classification describes the encoded code; it does not establish current legal form or ownership. Unknown codes are invalid **under this prototype's researched rules**, not declared nonexistent in all MCA records.

Full state and class tables are exported from `dist/validator.js`. Aliases from vehicle registration, ISO, GST or another system are not automatically accepted as CIN codes. See [research](docs/RESEARCH.md) for evidence and gaps.

## Input policy

- Trim leading/trailing JavaScript whitespace, including surrounding non-breaking spaces.
- Convert ASCII `a-z` to uppercase. Do not transliterate Unicode lookalikes.
- Split CRLF, LF and CR line endings. Skip whitespace-only lines and report the count.
- Retain every nonblank original input and its physical line number.
- Keep duplicates as separate results and identify the first matching normalised line.
- Flag internal spaces, punctuation and malformed characters rather than silently repairing them.
- Show all applicable segment errors when a CIN has the required length. Do not display guessed decoded fields for an invalid entry.
- Support mixed batches. Up to 10,000 physical lines; an oversized batch is rejected entirely with an explicit message, never silently truncated.
- Display 25 results per page. Filtering uses the complete batch, not just the current page.
- Clear stale results when input changes. Empty input produces a helpful message; empty filters produce a separate no-results message.

## Safety and accessibility

User input is inserted with `textContent` and DOM creation, never `innerHTML`. The app uses no remote scripts, fonts, APIs, analytics or input storage. A restrictive Content Security Policy disables network connections from app scripts. The host necessarily receives ordinary page requests; the app does not transmit the pasted identifiers.

Labels, native buttons/selects/details, keyboard focus styles, a skip link, an alert and a polite status region support accessible interaction. Results have textual status labels rather than colour alone. Browser checks are documented; this is not a claim of formal WCAG certification or exhaustive assistive-technology testing.

## Research

Primary material includes the [FIU-IND FINGate manual](https://www.fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf), [MCA historical company list](https://www.mca.gov.in/Ministry/pdf/llpreg_1980.pdf), [MCA 2009 LLP list](https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2009.pdf), and an [RBI committee report](https://rbi.org.in/SCRIPTs/PublicationReportDetails.aspx?FromDate=3%2F18%2F2009&SECID=21&SUBSECID=0). Some primary PDFs could be inspected only through indexed extracts; access limits and supplemental practitioner sources are detailed in [RESEARCH.md](docs/RESEARCH.md).

## Deployment

The deployable website consists of `dist/` only. Any static host can serve it; there are no environment variables, credentials or backend services.

- GitHub Pages: choose GitHub Actions under repository Settings > Pages, then use the included `.github/workflows/pages.yml`. It tests the project and uploads `dist/` as the Pages artifact.
- Netlify: upload `dist/` or import the repository; publish directory `dist`, no build command.
- Vercel: import this repository or run `npx vercel deploy --prod` from its root. The included `vercel.json` publishes `dist/` without a build step.
- Sites: `.openai/hosting.json` declares the associated static project. Deployment evidence and the actual URL are recorded separately in the submission handoff; a manifest or expected URL alone does not prove deployment.

Only project code, research, tests and development notes belong in this repository. Private AI conversations, exported account data, credentials and the personal submission bundle must remain outside it.

## Limitations

This checks a documented format plus supported researched codes, not allocation or authenticity. Code tables can require updates. No comprehensive official machine-readable CIN state/class registry was located. No entity existence, current listing status, legal classification, company name or filing status is established. No check digit or checksum was identified. Read the source identifier against the current MCA record before relying on it.
