# Verification notes

Date: 9 December 2026. Only performed checks are listed. This is not formal WCAG certification, penetration testing or official MCA verification.

## Validation tests

Command: `npm test` (Node built-in test runner).

First run: **24 passed, 0 failed**. Covered documented/assignment examples, lengths, L/U, malformed segment content, researched code tables, PN/OR/UR/DN/DD, early years, future/zero years with fixed clock, class uncertainty, LLPIN structure, unsupported foreign-like identifier, whitespace, ASCII case, CR/LF/CRLF, blank lines, duplicates, mixed input, HTML-like text, Unicode lookalikes, 500 lines and explicit 10,000-line bound.

The 500-line unit test checks every original entry, output ordering, last line number and counts. Clock-dependent tests explicitly pass `currentYear: 2026`.

## Desktop browser

In-app Chromium browser, viewport override **1440 x 1000**. Local server returned HTTP 200.

- Initial empty state rendered; submitting empty input showed the helpful error.
- Sample: four results, three format valid and one invalid. CIN breakdown preserved `019786`; LLP state/year/listing explicitly said not encoded.
- Invalid filter showed one error. Duplicate-only filter on nonduplicate sample showed the no-results message.
- 500-line mixed batch: total 500, valid 334, invalid 166, duplicates 497. First page had 25 cards; next showed 26-50 of 500, page 2/20.
- Error filtering considered the entire batch: 166 errors, seven pages.
- HTML-like image input was displayed as literal text; result container contained zero `img` elements.

## Mobile browser

Same browser, viewport override **390 x 844**; emulation is not a physical-phone test.

- Empty submission and mixed sample worked.
- Full-page screenshot inspected: stacked input/results, readable fields and working controls. Document width did not exceed viewport width.
- 500-line batch: 500 total, 250 valid, 250 invalid, 25 cards on first page; invalid filter page 2 displayed 26-50 of 250.
- Tab from input moved to Check; a solid focus outline was observed. Enter activated checking.
- The console error/warning query returned an empty list during these checks.

## Verification limits

- One browser engine; no Safari/Firefox or physical-device coverage.
- Keyboard spot checks, not a complete screen-reader or accessibility audit.
- No performance benchmark, stress test beyond the documented batches, or uptime guarantee.
- No live company/LLP records queried. Historical source examples are not current-record verification.
- Several government PDFs were accessible only via indexed extracts. Source access and code coverage uncertainty are recorded in RESEARCH.md.
- Final publication evidence, follow-up visual checks after the small mobile header adjustment, and final test run are appended during handoff.
