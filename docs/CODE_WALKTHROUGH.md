# Understand the project and prepare for the interview

## The flow in simple language

The user types a list and presses Check. `app.js` reads the text and passes it to `validateBatch()`. The batch function splits lines, remembers line numbers and duplicates, and calls `validateIdentifier()` for each nonblank entry. Each identifier returns a plain object containing its original input, normalised version, type, errors, notes and decoded fields. The UI then shows the summary and one page of results.

Hinglish: validator ko screen ke baare mein kuch nahi pata. Woh input leta hai aur result object deta hai. UI ka kaam us result ko readable form mein dikhana hai.

## Files to open in this order

1. `dist/index.html`: structure. Find the textarea `id="identifiers"`, the form `id="checker"`, and the results container `id="result-list"`. IDs let JavaScript find the right element.
2. `dist/validator.js`: rules. Start with `STATES`, `COMPANY_TYPES`, `normalizeIdentifier`, `validateIdentifier`, then `validateBatch`.
3. `dist/app.js`: behaviour. Read the submit event, `card()` and `render()`.
4. `tests/validator.test.js`: examples of expected behaviour.
5. `dist/styles.css`: visual styling and media queries for smaller screens.

## Important JavaScript ideas

| Code / term | Plain meaning |
| --- | --- |
| `export` / `import` | Share a function between files instead of copying it |
| Pure function | Same input/options give the same result; no screen or network changes |
| `slice(6,8)` | Read zero-based positions 6 and 7, meaning human characters 7-8 |
| `/^\d{5}$/` | Exactly five digits, nothing before or after |
| `Map` | Remember normalised identifiers and the first line where each occurred |
| `Object.hasOwn` | Check actual table entries, not inherited object properties |
| `textContent` | Display a string as text, not executable HTML |
| `DocumentFragment` | Collect result elements before inserting them together |
| Event listener | Run a function when the user types, clicks or changes a filter |
| `aria-live` | Let assistive technology announce a changed status |
| Media query | Apply different layout rules at a smaller screen width |

## Why a single regex is not enough

A regex can establish the right character pattern. It cannot by itself explain every wrong segment, establish an official company record, resolve source conflicts or validate an incorporation year against a controllable current year. This project checks each segment so it can give useful error messages.

`slice()` keeps values as strings. That matters because the registration segment `019786` should keep its leading zero. Convert the year to a number only to compare it with the current year.

## Why no backend?

The chosen task is local format checking. HTML/CSS/JavaScript can do it in the browser without an API key, database, or server. A genuine MCA lookup would be a separate feature requiring a supported data source, permissions and clear freshness/error handling. Do not claim the current project does that.

## Why pagination?

All identifiers are checked and retained in memory. Only 25 result cards are drawn at once. So 500 entries become 20 pages; changing a filter searches all 500. This prevents a very large page without silently deleting results.

## Small changes to practise

1. Change `PAGE_SIZE` in `app.js` from 25 to 10. Paste 500 entries; expect 50 pages.
2. Add a researched code to `STATES`. Add a test demonstrating that it is accepted and gets the right label. Cite the evidence before treating it as supported.
3. Change the text on the Check button in `index.html` and the matching busy/reset text in `app.js`.
4. Change the primary colour variable and verify text contrast and focus visibility.
5. Add a filter for LLPs: add an option in HTML and a matching condition in `render()`.
6. Add a test showing that the next year is rejected when `currentYear` is fixed to 2026.

Run `npm test` after a rule change. Reload the browser after source changes because the simple server has no automatic reload.

## Interview questions and answer points

**Does Format valid mean the company exists?** No. It means the identifier passes this checker's documented grammar and supported code rules. No registry request occurs.

**Why are LLP year/state missing?** Those details are not encoded in this serial identifier. They require an official lookup.

**Why accept lowercase?** It is an unambiguous convenience. We preserve the original, report normalisation, and only convert ASCII letters.

**Why keep duplicates?** Each input line may have operational meaning. We retain it and identify the first duplicate instead of silently removing it.

**How is HTML injection avoided?** User-controlled text enters the page through `textContent`, never `innerHTML`. A CSP is an additional restriction, not a replacement for safe rendering.

**Why not use today's state formation date?** A company's year can precede state reorganisation, and the encoded jurisdiction can change. MCA examples include TG with 2011.

**How do tests stay reliable next year?** The validator accepts `currentYear` as an option; tests supply 2026 explicitly.

**What real AI mistake was corrected?** The AI misidentified PN as Pondicherry. Source cross-checking corrected it to Pune/Maharashtra and a regression test now protects that mapping. Review the evidence yourself before describing what you personally checked.

**What would you improve next?** Obtain an authoritative, versioned code registry; add a supported official-record integration with freshness/source attribution; test with real users and assistive technology.

**What is the complexity?** Batch validation scans input characters and uses a Map for duplicate detection. Rendering draws one page. Very large batches have an explicit 10,000-line limit; the website is not intended to process unlimited files.

Be comfortable explaining these ideas in your own words. Reading this guide is not evidence that you have already practised or understood them.
