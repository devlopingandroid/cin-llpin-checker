# Development record

This is a development log, **not an AI transcript**. It records what actually happened in this chat. It must not be substituted for the assignment's complete, unedited conversations.

## Requirements and architecture

- Read both pages of the supplied PDF; previously rendered and inspected both pages.
- Limited this implementation to the technical assignment. The separate alignment form is outside scope.
- Chose buildless HTML/CSS/JavaScript because validation runs locally and does not need a server, credentials, framework or network lookup.
- Separated pure validation (`validator.js`) from UI (`app.js`) so rule changes can be tested independently.
- Chose a restrained navy/teal visual style, labelled input, per-entry disclosure cards, batch summary, error filter and 25-result pages. Pagination limits DOM work, not processed input.
- Preserved original line numbers and duplicates. Trimmed outer whitespace and converted ASCII case only; refused to repair ambiguous internal characters.
- Used `textContent` and DOM creation to render untrusted input safely. Added a restrictive CSP.

## Actual unsupported assumption and correction: PN

1. The assistant's earlier explanation listed a modern/common state-code set as though complete.
2. During research, an MCA historical company list showed `U22211PN1872PTC000006`.
3. The assistant then incorrectly said PN meant the former Pondicherry jurisdiction. This claim was made in commentary; it was **not intentionally introduced for the video**.
4. Cross-checking the example and a practitioner CIN explanation showed PN is associated with Pune/Maharashtra. PY is Puducherry.
5. The assistant explicitly corrected the claim in the chat, mapped PN to Maharashtra (Pune jurisdiction code), and added a test that asserts this mapping.

Evidence: [MCA historical example](https://www.mca.gov.in/Ministry/pdf/llpreg_1980.pdf#page=1), [CAclubIndia PN explanation](https://www.caclubindia.com/articles/corporate-identity-number-cin--25559.asp), and test `MCA historical examples: 1857, PN and 99999 are not rejected`.

Yash should describe this honestly in the video: the AI's research cross-check caught and corrected it. Do not claim that Yash personally discovered it unless he independently reviews the evidence and can explain it. The assignment wording asks for a mistake “you caught”; he should verify the mapping himself before making that first-person statement.

## Source conflicts and conservative decisions

- FLC is expanded differently in FIU-IND and ISID material. The app accepts the code but leaves its meaning for official-record verification instead of confidently repeating one interpretation.
- A historical government report uses PUB for public company; current documented examples use PLC. PUB receives a legacy caution rather than being silently equated with a current allocation.
- Avoided inventing a minimum legal incorporation year: 1857 is an observed early example, not proof of an exhaustive statutory boundary.
- Did not equate LLPIN's 7 alphanumeric characters with display length: AAA-0001 is 8 characters including the hyphen.
- Did not infer state, year or listing from LLPIN. Did not infer current ownership from the presence/absence of FTC.
- Direct access to several government PDFs failed; indexed extracts were used and the limitation is recorded.

## Verification actually performed

- First `npm test` run: 24 tests passed, 0 failed. Fixed current year: 2026.
- Local server: HTTP 200 confirmed.
- Browser at 1440 x 1000: empty input, sample with 3 valid/1 invalid, decoded CIN/LLPIN fields, invalid-only filter, duplicate filter with no matches.
- Desktop 500-line mixed batch: 500 checked, 334 format-valid, 166 invalid, 497 duplicates retained, 25 cards on page 1/20; page 2 displayed 26-50. HTML-like input produced no injected image element.
- Browser at 390 x 844: empty-input message, mixed sample, full-page visual inspection, no horizontal overflow, mobile 500-line batch (250 valid/250 invalid), error-filter pagination.
- Keyboard: Tab from textarea reached Check identifiers with visible outline; Enter activated checking. Browser console error/warning query returned none at that point.
- Visual inspection identified a crowded narrow-screen header. Changed mobile header to a stacked layout and increased result field-label/value sizes. Rechecked after change as recorded in VERIFICATION.md.

Publication and final source checks are recorded in the delivery status and verification notes. No transcript share link or email is created by the development log.

## Publication correction

The initial GitHub Pages run failed at the configuration step because the newly created repository did not yet have Pages enabled. The failed step was inspected, workflow-based Pages was enabled through the GitHub API, and the next requested run succeeded. The live Pages URL then returned HTTP 200. This was an actual deployment setup correction, not a deliberately staged failure.

The website also deployed successfully on Sites. The final public GitHub repository includes the same website source and a workflow that runs the validation tests before publishing `dist/`.
