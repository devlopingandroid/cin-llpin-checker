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

## Final checks and publication evidence

- Repeated `npm test` after the final interface change: **24 passed, 0 failed**. Raw console output is supplied in the separate submission bundle as `test-results.txt`.
- Published Sites version 1 from commit `21fd4e4a831d11544e5ac6e2a0b969617bc4f3ce`; deployment returned `succeeded` and URL https://cin-llpin-desk-checker.inquisitivecaribou128.chatgpt.site. Site access was explicitly set to public under the user's deployment request.
- Opened that published website in the browser. At 390 x 844, sample produced 4 total / 3 format-valid / 1 invalid; no horizontal overflow. Full-page mobile screenshot verified the corrected stacked header and readable field labels/values. At 1440 x 1000, inspected the final empty-state page visually.
- GitHub API confirmed https://github.com/devlopingandroid/cin-llpin-checker is public, with main as default branch. `git push github main` succeeded.
- The first GitHub Pages workflow failed at `actions/configure-pages` before Pages was enabled. Enabled workflow-based Pages, dispatched a new run, and confirmed [the subsequent run succeeded](https://github.com/devlopingandroid/cin-llpin-checker/actions/runs/48257834690).
- https://devlopingandroid.github.io/cin-llpin-checker/ returned HTTP 200 and the expected page title. Browser smoke checks on this primary URL are recorded in the separate final handoff.
- Tracked-file inspection showed project source/docs/tests only. No credentials, private transcript exports, account data, personal email draft or submission bundle were committed. The Sites manifest contains a project ID, not a secret.

The final documentation-only commit may be later than the deployment commit above; the tested website files were unchanged. See the final submission delivery record for the precise final repository commit and workflow status.
